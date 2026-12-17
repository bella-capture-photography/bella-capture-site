const {accessToken,reply,getMode}=require('./_shared.cjs');
const {openStore}=require('./_gift-store.cjs');
const {fulfill}=require('./_gift-fulfill.cjs');

exports.handler=async event=>{
if(event.httpMethod!=='POST')
return reply(405,{error:'Méthode interdite'});

try{
const test=getMode()==='sandbox';
const {orderId}=JSON.parse(event.body||'{}');

if(typeof orderId!=='string'||!/^[A-Z0-9]{10,30}$/.test(orderId))
throw Error('Commande invalide');

const store=await openStore(event);
const order=await store.get('orders/'+orderId,{type:'json'});

if(!order||order.test!==test)
throw Error('Commande introuvable');

const {base,token}=await accessToken();
const url=base+'/v2/checkout/orders/'+orderId;
const headers={Authorization:'Bearer '+token};

let r=await fetch(url,{headers});
let d=await r.json();

const unit=d.purchase_units?.[0];

if(!r.ok||d.id!==orderId||d.intent!=='CAPTURE'||
d.purchase_units?.length!==1||
unit?.amount?.currency_code!=='EUR'||
Number(unit.amount.value)!==order.amount)
throw Error('Commande ou montant incorrect');

if(d.status!=='COMPLETED'){

if(d.status!=='APPROVED')
throw Error('Paiement non approuvé');

await fetch(url+'/capture',{
method:'POST',
headers:{
...headers,
'Content-Type':'application/json',
'PayPal-Request-Id':'capture-'+orderId
},
body:'{}'
});

}

r=await fetch(url,{headers});
d=await r.json();

const captures=d.purchase_units?.[0]?.payments?.captures;
const cap=captures?.[0];

if(!r.ok||d.id!==orderId||d.status!=='COMPLETED'||
captures?.length!==1||
!cap?.id||cap.status!=='COMPLETED'||
cap.amount?.currency_code!=='EUR'||
Number(cap.amount.value)!==order.amount)
throw Error('Paiement non confirmé');

return reply(200,await fulfill(event,orderId,order,cap));

}catch(e){
return reply(400,{error:e.message});
}
};
