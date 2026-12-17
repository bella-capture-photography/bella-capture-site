const {getMode}=require('./_shared.cjs');

exports.notify=async(store,id,g,status)=>{
const test=getMode()==='sandbox';
if(g.test!==test)throw Error('Mode incorrect');
if(!process.env.BREVO_API_KEY)throw Error('Brevo non configuré');

const key='admin/'+id+'/'+status;
const old=await store.getWithMetadata(key,{type:'json'});
if(old&&old.data.state!=='failed')return;

const lock=await store.setJSON(key,{state:'sending'},old?{onlyIfMatch:old.etag}:{onlyIfNew:true});
if(!lock.modified)return;

const email='bellacapturee@gmail.com';

const text=`Acheteur : ${g.name}
E-mail : ${g.email}
Pour : ${g.recipient}
De la part de : ${g.giver}
Séance : ${g.session}
Formule : ${g.package}
Montant : ${g.amount} €
Référence : ${g.code}
Valable jusqu'au : ${g.expiresAt}
Destinataire : ${g.send}
Envoi : ${status==='sent'?'Confirmé':'À vérifier'}`;

const subject=(test?'TEST - ':'')+'Commande '+g.code+' - '+status;

const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},
body:JSON.stringify({sender:{name:'Bella Capture',email},to:[{email}],subject,textContent:text})
});

if(!r.ok){
if([401,403,429].includes(r.status))
await store.setJSON(key,{state:'failed'});
throw Error('Notification impossible');
}

await store.setJSON(key,{state:'sent'});
};
