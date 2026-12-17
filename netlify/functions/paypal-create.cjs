const {validate,accessToken,reply}=require('./_shared.cjs');
const {saveOrder}=require('./_gift-store.cjs');
const {randomUUID}=require('node:crypto');

exports.handler=async(event)=>{

  if(event.httpMethod!=='POST'){
    return reply(405,{error:'Méthode interdite'});
  }

  let stage='initialisation';

  try{

    console.log('BC : début de commande');

    if(process.env.PAYPAL_MODE!=='sandbox'){
      throw Error('Mode test obligatoire');
    }

    stage='validation du formulaire';

    const o=JSON.parse(event.body||'{}');

    if(o.cgvAccepted!==true||o.cgvVersion!=='2026-12-17'){
      throw Error('Vous devez accepter les conditions générales de vente.');
    }

    o.cgvAcceptedAt=new Date().toISOString();

    const amount=validate(o);

    if(o.giver&&(typeof o.giver!=='string'||o.giver.length>160)){
      throw Error('Nom invalide');
    }

    if(o.message&&typeof o.message!=='string'){
      throw Error('Message invalide');
    }

    console.log('BC : formulaire validé');

    stage='authentification PayPal';

    const {base,token}=await accessToken();

    console.log('BC : authentification réussie');

    stage='création de la commande PayPal';

    const origin=process.env.SITE_URL;

    const purchase={
      intent:'CAPTURE',
      purchase_units:[{
        description:'Bella Capture - '+o.session+' - '+o.package,
        amount:{
          currency_code:'EUR',
          value:amount.toFixed(2)
        }
      }],
      payment_source:{
        paypal:{
          experience_context:{
            return_url:origin+'/?gift=success',
            cancel_url:origin+'/?gift=cancel',
            user_action:'PAY_NOW'
          }
        }
      }
    };

    const r=await fetch(base+'/v2/checkout/orders',{
      method:'POST',
      headers:{
        Authorization:'Bearer '+token,
        'Content-Type':'application/json',
        'PayPal-Request-Id':randomUUID()
      },
      body:JSON.stringify(purchase)
    });

    console.log('BC : réponse PayPal '+r.status);

    const d=await r.json();

    if(!r.ok){
      throw Error('Création du paiement impossible');
    }

    const approvalUrl=d.links?.find(x=>
      x.rel==='payer-action'||x.rel==='approve'
    )?.href;

    if(!approvalUrl||!d.id){
      throw Error('Lien PayPal indisponible');
    }

    stage='sauvegarde de la commande et des CGV';

    console.log('BC : début sauvegarde');

    await saveOrder(event,d.id,o,amount);

    console.log('BC : sauvegarde réussie');

    stage='redirection';

    return reply(200,{
      orderId:d.id,
      approvalUrl
    });

  }catch(e){

    console.error('BC : échec à l’étape '+stage);

    return reply(400,{
      error:'Étape : '+stage+' - '+(e.message||'Erreur inconnue')
    });

  }

};
