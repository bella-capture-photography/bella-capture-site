const {accessToken,reply}=require('./_shared.cjs');
const capture=require('./paypal-capture.cjs');

exports.handler=async e=>{
if(e.httpMethod!=='POST')return reply(405,{});
try{
const webhook_id=process.env.PAYPAL_WEBHOOK_ID;
if(!webhook_id||process.env.PAYPAL_MODE!=='sandbox')
return reply(503,{});

const w=JSON.parse(e.body);
const h=Object.fromEntries(Object.entries(e.headers).map(([k,v])=>[k.toLowerCase(),v]));
const data={webhook_id,webhook_event:w};
for(const k of ['auth_algo','cert_url','transmission_id','transmission_sig','transmission_time']){
data[k]=h['paypal-'+k.replace(/_/g,'-')];
if(!data[k])return reply(401,{});
}
const {base,token}=await accessToken();
const r=await fetch(base+'/v1/notifications/verify-webhook-signature',{
method
