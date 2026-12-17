const {randomUUID,createHash}=require('node:crypto');

exports.handler=async event=>{

const reply=(statusCode,body)=>({
statusCode,
headers:{
'Content-Type':'application/json',
'Cache-Control':'no-store'
},
body:JSON.stringify(body)
});

if(event.httpMethod!=='POST')
return reply(405,{error:'Méthode refusée'});

try{

if((event.body||'').length>12000)
return reply(400,{error:'Demande trop longue'});

const data=JSON.parse(event.body||'{}');

const nom=String(data.nom||'').trim();
const email=String(data.email||'').trim().toLowerCase();
const date=String(data.date||'');
const commande=String(data.commande||'').trim();
const prestation=String(data.prestation||'').trim();

const contact='bellacapturee@gmail.com';

const publicMode=process.env.RETRACT_PUBLIC_ENABLED==='true';

if(!nom||!email||!date||!prestation)
return reply(400,{error:'Informations manquantes'});

if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
nom.length>150||email.length>254||
commande.length>150||prestation.length>1000||
!/^\d{4}-\d{2}-\d{2}$/.test(date))
return reply(400,{error:'Informations invalides'});

let id=randomUUID();

if(publicMode){

const secret=process.env.RETRACT_TURNSTILE_SECRET;
const token=String(data.token||'');

if(!secret)
return reply(503,{error:'Service indisponible'});

if(!token||token.length>2048)
return reply(400,{error:'Vérification anti-robot nécessaire'});

const verification=await fetch(
'https://challenges.cloudflare.com/turnstile/v0/siteverify',
{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({secret,response:token})
});

const result=await verification.json();

if(!verification.ok||!result.success||
result.hostname!=='bella-capture-photography.netlify.app'||
result.action!=='retractation')
return reply(400,{error:'Vérification anti-robot invalide'});

id=createHash('sha256').update(token).digest('hex');

}else if(email!==contact){

return reply(403,{error:'Mode test'});

}

const {connectLambda,getStore}=await import('@netlify/blobs');

connectLambda(event);

const store=getStore({
name:publicMode?'bella-retractations-live':'bella-retractations-test',
region:'eu-central-1',
consistency:'strong'
});

const reception=new Date();

const demande={
nom,email,date,commande,prestation,
reception:reception.toISOString(),
status:'received'
};

const saved=await store.setJSON(
'retractations/'+id,
demande,
{onlyIfNew:true}
);

if(!saved.modified)
return reply(409,{error:'Demande déjà enregistrée'});

const texte=[
'Bonjour '+nom+',',
'Bella Capture accuse réception de votre demande de rétractation.',
'Date et heure de réception : '+reception.toLocaleString('fr-FR',{
timeZone:'Europe/Paris'
}),
'Référence : '+id,
'Date de commande : '+date,
'Référence de commande : '+(commande||'Non renseignée'),
'Prestation concernée : '+prestation,
'Nous allons examiner votre demande.',
'Sandra - Bella Capture Photography'
].join('\n\n');

try{

const response=await fetch(
'https://api.brevo.com/v3/smtp/email',
{
method:'POST',
headers:{
'api-key':process.env.BREVO_API_KEY,
'Content-Type':'application/json'
},
body:JSON.stringify({
sender:{name:'Bella Capture Photography',email:contact},
to:[{email}],
...(email!==contact?{bcc:[{email:contact}]}:{}),
replyTo:{email:contact},
subject:(publicMode?'':'TEST - ')+'Bella Capture - Accusé de rétractation',
textContent:texte
})
});

if(!response.ok)
throw Error('Envoi non confirmé');

await store.setJSON('retractations/'+id,{
...demande,status:'sent'
});

return reply(200,{success:true,reference:id});

}catch{

return reply(502,{
received:true,
reference:id,
error:'Demande enregistrée, mais e-mail non confirmé'
});

}

}catch{

return reply(500,{error:'Erreur serveur'});

}

};
