const {getMode}=require('./_shared.cjs');
const {sendGift}=require('./_gift-mail.cjs');

exports.deliver=async(store,id,gift,pdf)=>{

const test=getMode()==='sandbox';

if(gift.test!==test)
throw Error('Mode incorrect');

const norm=s=>String(s||'').trim().toLowerCase();

const buyer=norm(gift.email);
const recipient=norm(gift.recipientEmail);

if(!['acheteur','beneficiaire','deux'].includes(gift.send))
throw Error('Destination invalide');

if(gift.send!=='acheteur'&&!recipient)
throw Error('Adresse bénéficiaire manquante');

const jobs=[{
key:'buyer',
email:buyer,
role:'buyer',
withGift:gift.send!=='beneficiaire'||buyer===recipient
}];

if(gift.send!=='acheteur'&&recipient!==buyer){
jobs.push({
key:'recipient',
email:recipient,
role:'gift',
withGift:true
});
}

if(jobs.some(j=>!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(j.email)))
throw Error('Adresse invalide');

if(test){
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);

if(jobs.some(j=>!allowed.includes(j.email)))
throw Error('Adresse non autorisée pour le test');
}

const ids=[];

for(const job of jobs){

const key='delivery/'+id+'/'+job.key;

const old=await store.getWithMetadata(key,{type:'json'});

if(old?.data?.state==='sent'){
ids.push(old.data.messageId);
continue;
}

if(old&&old.data.state!=='failed')
throw Error('Envoi en attente de vérification');

const lock=await store.setJSON(
key,
{state:'sending'},
old?{onlyIfMatch:old.etag}:{onlyIfNew:true}
);

if(!lock.modified)
throw Error('Envoi en cours');

let result;

try{
result=await sendGift(
gift,pdf,job.email,job.role,job.withGift
);
}catch(e){

if(/Envoi Brevo impossible : (401|403|429)$/.test(e.message))
await store.setJSON(key,{state:'failed'});

throw e;
}

await store.setJSON(key,{
state:'sent',
messageId:result.messageId
});

ids.push(result.messageId);
}

return {messageId:ids.join(',')};
};
