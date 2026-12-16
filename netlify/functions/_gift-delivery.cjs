const {sendGift}=require('./_gift-mail.cjs');
exports.deliver=async(store,id,gift,pdf)=>{
const norm=s=>String(s||'').trim().toLowerCase();
const targets=[...new Set((gift.send==='acheteur'?[gift.email]:gift.send==='beneficiaire'?[gift.recipientEmail]:[gift.email,gift.recipientEmail]).map(norm))];
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);
if(targets.some(t=>!t||!allowed.includes(t)))
throw Error('Adresse non autorisée');
const ids=[];
for(const [i,email] of targets.entries()){
const key='delivery/'+id+'/'+i;
const old=await store.getWithMetadata(key,{type:'json'});
if(old?.data?.state==='sent'){
ids.push(old.data.messageId);continue;
}
if(old&&old.data.state!=='failed')
throw Error('Envoi en attente de vérification');
const lock=await store.setJSON(key,{state:'sending'},old?{onlyIfMatch:old.etag}:{onlyIfNew:true});
if(!lock.modified)throw Error('Envoi en cours');
let result;
try{
result=await sendGift({...gift,email,send:'acheteur'},pdf);
}catch(e){
if(/Envoi Brevo impossible : (401|403|429)$/.test(e.message))
await store.setJSON(key,{state:'failed'});
throw e;
}
await store.setJSON(key,{state:'sent',messageId:result.messageId});
ids.push(result.messageId);
}
return {messageId:ids.join(',')};
};
