const {getMode}=require('./_shared.cjs');

exports.notify=async(store,id,g,status)=>{

const test=getMode()==='sandbox';

if(g.test!==test)
throw Error('Mode incorrect');

if(!process.env.BREVO_API_KEY)
throw Error('Brevo non configuré');

const key='admin/'+id+'/'+status;

const old=await store.getWithMetadata(key,{type:'json'});

if(old&&old.data.state!=='failed')
return;

const lock=await store.setJSON(
key,
{state:'sending'},
old?{onlyIfMatch:old.etag}:{onlyIfNew:true}
);

if(!lock.modified)return;

const email='bellacapturee@gmail.com';

const text=[
test?'COMMANDE DE TEST':'NOUVELLE COMMANDE',
'Paiement confirmé',
'Acheteur : '+g.name,
'E-mail : '+g.email,
'Pour : '+g.recipient,
'De la part de : '+g.giver,
'Séance : '+g.session,
'Formule : '+g.package,
'Montant : '+Number(g.amount).toFixed(2)+' €',
'Référence : '+g.code,
'Valable jusqu’au : '+g.expiresAt,
'Destinataire : '+g.send,
'Envoi : '+(status==='sent'?'Confirmé':'À vérifier'),
'Bella Capture Photography'
].join('\n\n');

const subject=(test?'TEST - ':'')+
(status==='sent'?'Nouvelle commande - ':'Envoi
