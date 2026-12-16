const {accessToken,reply}=require('./_shared.cjs');
exports.handler=async e=>{
const out=n=>reply(n,{});
if(e.httpMethod!=='POST')return out(405);
try{
const webhook_id=process.env.PAYPAL_WEBHOOK_ID;
if(!webhook_id||process.env.PAYPAL_MODE!=='sandbox')return out(503);
const w=JSON.parse(e.body),b={webhook_id,webhook_event:w},h={};
for(const k in e.headers)h[k.toLowerCase()]=e.headers[k];
for(const k of ['auth_algo','cert_url','transmission_id','transmission_sig','transmission_time'])
b[k]=h['paypal-'+k.replace('_','-')];
const {base,token}=await accessToken();
const r=await fetch(base+'/v1/notifications/verify-webhook-signature',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(b)});
if(!r.ok||((await r.json()).verification_status!=='SUCCESS'))return out(503);
const id=w.event_type==='CHECKOUT.ORDER.APPROVED'?w.resource.id:w.event_type==='PAYMENT.CAPTURE.COMPLETED'?w.resource.supplementary_data?.related_ids?.order_id:null;
if(!id)return out(200);
const a=await require('./paypal-capture.cjs').handler({...e,body:JSON.stringify({orderId:id})});
return out(a.statusCode===200&&JSON.parse(a.body).emailSent?200:503);
}catch{return out(503)}
};
