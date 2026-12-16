exports.sendGift=async(o,pdf)=>{
if(!o.test)throw Error('Envoi réel désactivé');
if(!process.env.BREVO_API_KEY)
throw Error('Brevo non configuré');

const email='bellacapturee@gmail.com';

const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{
'api-key':process.env.BREVO_API_KEY,
'Content-Type':'application/json'
},
body:JSON.stringify({
sender:{
name:'Bella Capture Photography',
email:email
},
replyTo:{email:email},
to:[{email:email}],
subject:'TEST - Votre bon cadeau Bella Capture',
textContent:'Bonjour,\n\nVeuillez trouver votre bon cadeau de test en pièce jointe.\n\nBella Capture Photography',
attachment:[{
name:'Bon-cadeau-Bella-Capture.pdf',
content:pdf.toString('base64')
}]
})
});

if(!r.ok)throw Error('Envoi Brevo impossible : '+r.status);
return await r.json();
};
