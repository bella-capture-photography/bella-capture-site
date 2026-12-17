const {validate,accessToken,reply,getMode,siteUrl,webhookId}=require('./_shared.cjs');
const {saveOrder}=require('./_gift-store.cjs');
const {randomUUID}=require('node:crypto');
const terms=require('../gift-terms.cjs');

exports.handler=async event=>{
if(event.httpMethod!=='POST')
return reply(405,{error:'Méthode interdite'});

let stage='Configuration';

try{
const mode=getMode();
const test=mode==='sandbox';

if(!process.env.BREVO_API_KEY||!webhookId())
throw Error('Configuration incomplète');

stage='Formulaire';
const o=JSON.parse(event.body||'{}');

if(o.cgvAccepted!==true||o.cgvVersion!==terms.version)
throw Error('Vous devez accepter les CGV');

const amount=validate(o);

if(typeof o.giver!=='string'||!o.giver.trim()||o.giver.length>160)
throw Error('Nom invalide');

if(test){
const norm=s=>String(s||'').trim().toLowerCase();
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);
const targets=[o.email];

if(o.send!=='acheteur')
targets.push(o.recipientEmail);

if(targets.some(e=>!allowed.includes(norm(e))))
throw Error('Adresse non autorisée pour le test');
}

stage='Authentification PayPal';
const {base,token}=await accessToken();

const origin=siteUrl().replace(/\/+$/,'');

stage='Création du paiement';

const r=await fetch(base+'/v2/checkout/orders',{
method:'POST',
headers:{
Authorization:'Bearer '+token,
'Content-Type':'application/json',
'PayPal-Request-Id':randomUUID()
},
body:JSON.stringify({
intent:'CAPTURE',
purchase_units:[{
description:'Bella Capture - '+o.session+' - '+o.package,
amount:{
currency_code:'EUR',
value:amount.toFixed(2)
}
}],
payment_source:{
paypal:{
experience_context:{
brand_name:'Bella Capture Photography',
locale:'fr-FR',
shipping_preference:'NO_SHIPPING',
return_url:origin+'/?gift=success',
cancel_url:origin+'/?gift=cancel',
user_action:'PAY_NOW'
}
}
}
})
});

const d=await r.json();

if(!r.ok||!d.id)
throw Error('Création du paiement impossible');

const approvalUrl=d.links?.find(x=>
x.rel==='payer-action'||x.rel==='approve')?.href;

if(!approvalUrl)
throw Error('Lien PayPal indisponible');

const u=new URL(approvalUrl);

const valid=test?
/(^|\.)sandbox\.paypal\.com$/.test(u.hostname):
['paypal.com','www.paypal.com'].includes(u.hostname);

if(u.protocol!=='https:'||!valid)
throw Error('Lien PayPal invalide');

stage='Sauvegarde';

await saveOrder(event,d.id,o,amount);

return reply(200,{orderId:d.id,approvalUrl});

}catch(e){
console.error('BC : échec - '+stage);
return reply(400,{error:stage+' : '+e.message});
}
};
