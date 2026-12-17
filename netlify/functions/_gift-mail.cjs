exports.sendGift=async(g,pdf,target=g.email,role='gift',withGift=true)=>{
if(!g.test)throw Error('Envoi réel désactivé');
if(!process.env.BREVO_API_KEY)throw Error('Brevo non configuré');
const norm=s=>String(s||'').trim().toLowerCase();
target=norm(target);
if(!target||!(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm).includes(target))throw Error('Adresse non autorisée pour le test');

const email='bellacapturee@gmail.com',attachment=[];
if(withGift)attachment.push({name:'Bon-cadeau.pdf',content:pdf.toString('base64')});

let subject='TEST - Votre bon cadeau Bella Capture';
let textContent='Bonjour,\nVotre bon cadeau de test est joint.\nBella Capture Photography';

if(role==='buyer'){
if(!g.cgvHtml||!g.cgvVersion)throw Error('Copie des CGV indisponible');
attachment.push({name:'CGV-Bella-Capture-'+g.cgvVersion+'.html',content:Buffer.from(g.cgvHtml).toString('base64')});
subject='TEST - Confirmation de commande Bella Capture';
textContent=['Bonjour '+g.name,'Paiement de test confirmé.',g.session+' - '+g.package,'Montant : '+Number(g.amount).toFixed(2)+' €','Référence : '+g.code,'Valable jusqu’au : '+g.expiresAt,'CGV jointes : '+g.cgvVersion,withGift?'Bon cadeau joint.':'Bon cadeau destiné au bénéficiaire choisi.','Bella Capture Photography'].join('\n\n');
}

const r=await fetch('https://api.brevo.com/v3/smtp/email',{
method:'POST',
headers:{'api-key':process.env.BREVO_API_KEY,'Content-Type':'application/json'},
body:JSON.stringify({sender:{name:'Bella Capture Photography',email},replyTo:{email},to:[{email:target}],subject,textContent,attachment})
});

if(!r.ok)throw Error('Envoi Brevo impossible : '+r.status);
return {messageId:(await r.json()).messageId};
};
