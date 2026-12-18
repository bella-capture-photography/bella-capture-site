const {getMode}=require('./_shared.cjs');

exports.sendGift=async(g,pdf,target=g.email,role='gift',withGift=true)=>{

const test=getMode()==='sandbox';

if(g.test!==test)
throw Error('Mode incorrect');

if(!process.env.BREVO_API_KEY)
throw Error('Brevo non configuré');

const norm=s=>String(s||'').trim().toLowerCase();
target=norm(target);

if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target))
throw Error('Adresse invalide');

if(test){
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);

if(!allowed.includes(target))
throw Error('Adresse non autorisée pour le test');
}

const email='bellacapturee@gmail.com';
const prefix=test?'TEST - ':'';
const attachment=[];

if(withGift){
attachment.push({
name:'Bon-cadeau-Bella-Capture.pdf',
content:pdf.toString('base64')
});
}

let subject=prefix+'Votre bon cadeau Bella Capture';

let textContent=[
'Bonjour '+g.recipient+',',
'Un précieux souvenir vous attend !',
g.giver+' vous offre une séance photo chez Bella Capture Photography.',
'Votre bon cadeau est en pièce jointe.',
'Valable jusqu’au : '+g.expiresAt,
'Pour réserver votre séance : '+email,
'Au plaisir de vous rencontrer,',
'Bella Capture Photography'
].join('\n\n');

if(role==='buyer'){

if(!g.cgvHtml||!g.cgvVersion)
throw Error('Copie des CGV indisponible');

attachment.push({
name:'CGV-Bella-Capture-'+g.cgvVersion+'.html',
content:Buffer.from(g.cgvHtml).toString('base64')
});

subject=prefix+'Confirmation de votre commande Bella Capture';

textContent=[
'Bonjour '+g.name+',',
'Merci pour votre confiance !',
test?'Votre paiement de test est confirmé.':'Votre paiement est confirmé.',
'Séance : '+g.session,
'Formule : '+g.package,
'Montant payé : '+Number(g.amount).toFixed(2)+' €',
'Référence : '+g.code,
'Pour : '+g.recipient,
'Valable jusqu’au : '+g.expiresAt,
withGift?'Votre bon cadeau est en pièce jointe.':'Le bon cadeau est destiné au bénéficiaire choisi.',
'Vos conditions générales de vente et nos coordonnées légales figurent dans le document joint.',
'Au plaisir de vous rencontrer,',
'Bella Capture Photography',
'Contact : '+email,
'SIRET : 97886896600018'
].join('\n\n');
}

if(test)
textContent='MODE TEST - Aucun paiement réel\n\n'+textContent;

const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{
'api-key':process.env.BREVO_API_KEY,
'Content-Type':'application/json'
},
body:JSON.stringify({
sender:{
name:'Bella Capture Photography',
email
},
replyTo:{email},
to:[{email:target}],
subject,
textContent,
attachment
})
});

if(!r.ok)
throw Error('Envoi Brevo impossible : '+r.status);

const d=await r.json();

if(!d.messageId)
throw Error('Envoi à vérifier');

return {messageId:d.messageId};
};
