exports.sendGift=async(o,pdf,target=o.email,role='gift',withGift=true)=>{
if(!o.test)throw Error('Envoi réel désactivé');
if(!process.env.BREVO_API_KEY)throw Error('Brevo non configuré');

const norm=s=>String(s||'').trim().toLowerCase();
const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);
target=norm(target);
if(!target||!allowed.includes(target))throw Error('Adresse non autorisée pour le test');

const email='bellacapturee@gmail.com';
const attachments=[];

if(withGift){
attachments.push({name:'Bon-cadeau-Bella-Capture.pdf',content:pdf.toString('base64')});
}

let subject='TEST - Votre bon cadeau Bella Capture';
let text='Bonjour,\n\nVous trouverez votre bon cadeau de test en pièce jointe.\n\nBella Capture Photography';

if(role==='buyer'){
if(!o.cgvHtml||!o.cgvVersion)throw Error('Copie des CGV indisponible');
attachments.push({name:'CGV-Bella-Capture-'+o.cgvVersion+'.html',content:Buffer.from(o.cgvHtml,'utf8').toString('base64')});
subject='TEST - Confirmation de commande Bella Capture';
text='Bonjour '+o.name+',\n\nVotre paiement de test est confirmé.\n\nSéance : '+o.session+'\nFormule : '+o.package+'\nMontant : '+Number(o.amount).toFixed(2)+' €\nRéférence : '+o.code+'\nValable jusqu’au : '+o.expiresAt+'\nCGV acceptées : '+o.cgvVersion+'\n\nLes CGV sont jointes à cet e-mail.\n'+(withGift?'Votre bon cadeau est également joint.':'Le bon cadeau est destiné au bénéficiaire choisi.')+'\n\nBelle journée,\nBella Capture Photography';
}

const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},
body:JSON.stringify({sender:{name:'Bella Capture Photography',email},replyTo:{email},to:[{email:target}],subject,textContent:text,attachment:attachments})
});

if(!r.ok)throw Error('Envoi Brevo impossible : '+r.status);
const d=await r.json();
return {messageId:d.messageId};
};
