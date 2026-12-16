exports.sendGift=async(o,pdf)=>{
if(!o.test)throw Error('Envoi réel désactivé');
if(!process.env.BREVO_API_KEY)
throw Error('Brevo non configuré');

const norm=s=>String(s||'').trim().toLowerCase();
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);
const buyer=norm(o.email),recipient=norm(o.recipientEmail);
const targets=o.send==='acheteur'?[buyer]:
o.send==='beneficiaire'?[recipient]:[buyer,recipient];

const recipients=[...new Set(targets)];

if(recipients.some(e=>!e||!allowed.includes(e)))
throw Error('Adresse non autorisée pour le test');

const email='bellacapturee@gmail.com';
const ids=[];

for(const target of recipients){
const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{
'api-key':process.env.BREVO_API_KEY,
'Content-Type':'application/json'
},
body:JSON.stringify({
sender:{name:'Bella Capture Photography',email},
replyTo:{email},
to:[{email:target}],
subject:'TEST - Votre bon cadeau Bella Capture',
textContent:'Bonjour,\n\nVotre bon cadeau de test est en pièce jointe.\n\nBella Capture Photography',
attachment:[{
name:'Bon-cadeau-Bella-Capture.pdf',
content:pdf.toString('base64')
}]
})
});

if(!r.ok)throw Error('Envoi Brevo impossible : '+r.status);
const d=await r.json();
ids.push(d.messageId);
}
return {messageId:ids.join(',')};
};
