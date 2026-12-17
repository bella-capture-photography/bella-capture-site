const {randomUUID,createHash}=require('node:crypto');

exports.handler=async event=>{
const reply=(statusCode,body)=>({
statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},
body:JSON.stringify(body)
});

if(event.httpMethod!=='POST')
return reply(405,{error:'Méthode refusée'});

try{

if((event.body||'').length>12000)
return reply(400,{error:'Demande trop longue'});

const d=JSON.parse(event.body||'{}');
const nom=String(d.nom||'').trim();
const email=String(d.email||'').trim().toLowerCase();
const date=String(d.date||'');
const commande=String(d.commande||'').trim();
const prestation=String(d.prestation||'').trim();
const contact='bellacapturee@gmail.com';
const live=process.env.RETRACT_PUBLIC_ENABLED==='true';

if(!nom||!email||!date||!prestation||
!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
nom.length>150||email.length>254||
commande.length>150||prestation.length>1000||
!/^\d{4}-\d{2}-\d{2}$/.test(date))
return reply(400,{error:'Informations invalides'});

let id=randomUUID();

if(live){

const secret=String(process.env.RETRACT_TURNSTILE_SECRET_V2||'').trim();
const token=String(d.token||'').trim();

if(!secret)
return reply(503,{error:'Nouvelle clé secrète absente'});

if(secret==='0x4AAAAAAG05pf8pvTB0obJq')
return reply(503,{error:'Clé publique utilisée à la place du secret'});

if(!token||token.length>2048)
return reply(400,{error:'Vérification nécessaire'});

const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
method:'POST',
body:new URLSearchParams({secret,response:token})
});

const v=await r.json();

console.log('CF2',r.status,v.success,v.hostname,v.action,v['error-codes']);

if(!r.ok||!v.success)
return reply(400,{error:'Cloudflare V2 : '+(v['error-codes']||[]).join(', ')});

if(v.hostname!=='bella-capture-photography.netlify.app'||v.action!=='retractation')
return reply(400,{error:'Vérification incorrecte'});

id=createHash('sha256').update(token).digest('hex');

}else if(email!==contact){
return reply(403,{error:'Mode test'});
}

const {connectLambda,getStore}=await import('@netlify/blobs');
connectLambda(event);

const store=getStore({
name:live?'bella-retractations-live':'bella-retractations-test',
region:'eu-central-1',
consistency:'strong'
});

const reception=new Date();
const demande={nom,email,date,commande,prestation,reception:reception.toISOString(),status:'received'};

const saved=await store.setJSON('retractations/'+id,demande,{onlyIfNew:true});

if(!saved.modified)
return reply(409,{error:'Demande déjà enregistrée'});

const texte=`Bonjour ${nom},

Bella Capture accuse réception de votre demande de rétractation.

Réception : ${reception.toLocaleString('fr-FR',{timeZone:'Europe/Paris'})}
Référence : ${id}
Date de commande : ${date}
Commande : ${commande||'Non renseignée'}
Prestation : ${prestation}

Sandra - Bella Capture Photography`;

try{
const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},
body:JSON.stringify({
sender:{name:'Bella Capture',email:contact},
to:[{email}],
...(email!==contact?{bcc:[{email:contact}]}:{}),
replyTo:{email:contact},
subject:'Bella Capture - Accusé de rétractation',
textContent:texte
})
});

if(!r.ok)throw Error('Brevo');

await store.setJSON('retractations/'+id,{...demande,status:'sent'});

return reply(200,{success:true,reference:id});

}catch{
return reply(502,{received:true,reference:id,error:'E-mail non confirmé'});
}

}catch{
return reply(500,{error:'Erreur serveur'});
}
};
