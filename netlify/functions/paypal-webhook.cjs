const {accessToken,webhookId,reply}=require('./_shared.cjs');

exports.handler=async e=>{
let s='GET';
const out=n=>(console.log('Webhook',s,n),reply(n,{}));

if(e.httpMethod!=='POST')return out(405);

try{

s='config';
const webhook_id=webhookId();
if(!webhook_id)return out(503);

const w=JSON.parse(e.body);
const b={webhook_id,webhook_event:w},h={};

for(const k in e.headers)h[k.toLowerCase()]=e.headers[k];

for(const k of 'auth_algo cert_url transmission_id transmission_sig transmission_time'.split(' ')){
b[k]=h['paypal-'+k.replace('_','-')];
if(!b[k])return out(400);
}

s='verify';
const {base,token}=await accessToken();

const r=await fetch(base+'/v1/notifications/verify-webhook-signature',{
method:'POST',
headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
body:JSON.stringify(b)
});

s+=r.status;

if(!r.ok||(await r.json()).verification_status!=='SUCCESS')return out(503);

const v=w.resource,t=w.event_type;
const id=t==='CHECKOUT.ORDER.APPROVED'?v.id:t==='PAYMENT.CAPTURE.COMPLETED'?v.supplementary_data?.related_ids?.order_id:null;

if(!id)return out(200);

s='capture';

const a=await require('./paypal-capture.cjs').handler({...e,body:JSON.stringify({orderId:id})});

s+=a.statusCode;

return out(a.statusCode===200&&JSON.parse(a.body).emailSent?200:503);

}catch{
return out(503);
}
};
