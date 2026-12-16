const {accessToken,reply}=require('./_shared.cjs');
const {openStore}=require('./_gift-store.cjs');
const {fulfill}=require('./_gift-fulfill.cjs');

exports.handler=async event=>{
if(event.httpMethod!=='POST')return reply(405,{error:'Méthode interdite'});
try{
if(process.env.PAYPAL_MODE!=='sandbox')throw Error('Mode test obligatoire');
const {orderId}=JSON.parse(event.body||'{}');
if(!/^[A-Z0-9]{10,30}$/.test(orderId||''))
throw Error('Commande invalide');

const store=await openStore(event);
const order=await store.get('orders/'+orderId,{type:'json'});
if(!order)throw Error('Commande introuvable');

const {base,token}=await accessToken();
const url=base+'/v2/checkout/orders/'+orderId;
const headers={Authorization:'Bearer '+token};

let r=await fetch(url,{headers});
let d=await r.json();
const unit=d.purchase_units?.[0];

if(!r.ok||unit?.amount?.currency_code!=='EUR'||
Number(unit.amount.value)!==order.amount)
throw Error('Montant incorrect');

if(d.status!=='COMPLETED'){
r=await fetch(url+'/capture',{
method:'POST',
headers:{...headers,
'Content-Type':'application/json',
'PayPal-Request-Id':'capture-'+orderId},
body:'{}'
});
}

r=await fetch(url,{headers});
d=await r.json();
const cap=d.purchase_units?.[0]?.payments?.captures?.[0];

if(!r.ok||cap?.status!=='COMPLETED'||
cap.amount?.currency_code!=='EUR'||
Number(cap.amount.value)!==order.amount)
throw Error('Paiement non confirmé');

return reply(200,await fulfill(event,orderId,order,cap));
}catch(e){return reply(400,{error:e.message})}
};
