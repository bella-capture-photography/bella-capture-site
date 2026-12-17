const {sendGift}=require('./_gift-mail.cjs');

exports.deliver=async(store,id,gift,pdf)=>{

  const norm=s=>String(s||'').trim().toLowerCase();

  const buyer=norm(gift.email);
  const recipient=norm(gift.recipientEmail);

  if(!['acheteur','beneficiaire','deux'].includes(gift.send))
  throw Error('Destination invalide');

  if(gift.send!=='acheteur'&&!recipient)
  throw Error('Adresse bénéficiaire manquante');

  const jobs=[{
    key:'buyer',
    email:buyer,
    role:'buyer',
    withGift:gift.send!=='beneficiaire'||buyer===recipient
  }];

  if(gift.send!=='acheteur'&&recipient!==buyer){

    jobs.push({
      key:'recipient',
      email:recipient,
     
