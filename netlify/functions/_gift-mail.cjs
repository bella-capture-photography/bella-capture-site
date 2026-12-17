exports.sendGift=async(o,pdf,target=o.email,role='gift',withGift=true)=>{

  if(!o.test)throw Error('Envoi réel désactivé');

  if(!process.env.BREVO_API_KEY)
  throw Error('Brevo non configuré');

  const norm=s=>String(s||'').trim().toLowerCase();

  const allowed=(process.env.GIFT_TEST_EMAILS||'').split(',').map(norm);

  target=norm(target);

  if(!target||!allowed.includes(target))
  throw Error('Adresse non autorisée pour le test');

  const email='bellacapturee@gmail.com';

  const attachments=[];

  if(withGift){
    attachments.push({
      name:'Bon-cadeau-Bella-Capture.pdf',
      content:pdf.toString('base64')
    });
  }

  let subject='TEST - Votre bon cadeau Bella Capture';

  let text='Bonjour,\n\nVous trouverez votre bon cadeau de test en pièce jointe.\n\nBella Capture Photography';

  if(role==='buyer'){

    if(!o.cgvHtml||!o.cgvVersion)
    throw Error('Copie des CGV indisponible');

    attachments.push({
      name:'CGV-Bella-Capture-'+o.cgvVersion+'.html',
      content:Buffer.from(o.cgvHtml,'utf8').toString('base64')
    });

    subject='TEST - Confirmation de commande Bella Capture';

    text='Bonjour '+o.name+
    ',\n\nVotre paiement de test est confirmé.'+
    '\n\nSéance : '+o.session+
    '\nFormule : '+o.package+
