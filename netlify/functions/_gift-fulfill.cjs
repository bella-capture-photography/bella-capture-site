const {openStore}=require('./_gift-store.cjs');
const {makePdf}=require('./_gift-pdf.cjs');
const {deliver}=require('./_gift-delivery.cjs');
const {notify}=require('./_gift-admin.cjs');

exports.fulfill=async(event,id,order,capture)=>{
const store=await openStore(event);
const key='orders/'+id;
const entry=await store.getWithMetadata(key,{type:'json'});
if(!entry)throw Error('Commande introuvable');
let gift=entry.data;
const tell=async status=>{
try{await notify(store,id,gift,status)}
catch{console.log('Notification admin à vérifier')}
};
if(gift.status==='sent'){
await tell('sent');
return {paid:true,emailSent:true};
}
if(await store.get('locks/'+id))
return {paid:true,emailSent:false,error:'Ancienne commande à vérifier'};
if(gift.status==='pending'){
const date=new Date(capture.create_time||Date.now());
const expiry=new Date(date);
const month=expiry.getUTCMonth();
expiry.setUTCFullYear(expiry.getUTCFullYear()+1);
if(expiry.getUTCMonth()!==month)expiry.setUTCDate(0);
  gift={...gift,test:true,code:'BC-TEST-'+id,
expiresAt:expiry.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'}),
paidAt:date.toISOString(),status:'paid'};
const saved=await store.setJSON(key,gift,{onlyIfMatch:entry.etag});
if(!saved.modified)return {paid:true,emailSent:false};
}
try{
const pdf=await makePdf(gift);
await store.set('pdf/'+id,pdf);
const result=await deliver(store,id,gift,pdf);
await store.setJSON(key,{...gift,status:'sent',messageId:result.messageId});
await tell('sent');
return {paid:true,emailSent:true};
}catch(e){
await tell('waiting');
return {paid:true,emailSent:false,error:e.message};
}
};
