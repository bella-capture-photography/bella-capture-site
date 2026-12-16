const {openStore}=require('./_gift-store.cjs');
const {makePdf}=require('./_gift-pdf.cjs');
const {sendGift}=require('./_gift-mail.cjs');

exports.fulfill=async(event,id,order,capture)=>{
const store=await openStore(event);

const lock=await store.setJSON('locks/'+id,{
startedAt:new Date().toISOString()
},{onlyIfNew:true});

if(!lock.modified){
const saved=await store.get('orders/'+id,{type:'json'});
return {paid:true,emailSent:saved?.status==='sent'};
}

const date=new Date(capture.create_time||Date.now());
const expiry=new Date(date);
const month=expiry.getUTCMonth();
expiry.setUTCFullYear(expiry.getUTCFullYear()+1);
if(expiry.getUTCMonth()!==month)expiry.setUTCDate(0);

const gift={
...order,
test:true,
code:'BC-TEST-'+id,
expiresAt:expiry.toLocaleDateString('fr-FR',{
timeZone:'Europe/Paris'
}),
paidAt:date.toISOString(),
status:'paid'
};

await store.setJSON('orders/'+id,gift);

try{
const pdf=await makePdf(gift);
await store.set('pdf/'+id,pdf);
const result=await sendGift(gift,pdf);
gift.status='sent';
gift.messageId=result.messageId;
await store.setJSON('orders/'+id,gift);
return {paid:true,emailSent:true};
}catch(e){
gift.status='email_error';
await store.setJSON('orders/'+id,gift);
return {paid:true,emailSent:false,error:e.message};
}
};
