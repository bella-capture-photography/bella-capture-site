const {validate,accessToken,reply} = require('./_shared.cjs');
const {randomUUID} = require('node:crypto');

exports.handler = async event => {
  if (event.httpMethod !== 'POST')
    return reply(405,{error:'Méthode interdite'});

  try {
    const o = JSON.parse(event.body || '{}');
    const amount = validate(o);
    const {base,token} = await accessToken();
    const origin = process.env.SITE_URL;

    if (!origin || !/^https:\/\//.test(origin))
      throw Error('Adresse du site non configurée');

    const response = await fetch(base + '/v2/checkout/orders', {
      method:'POST',
      headers:{
        Authorization:'Bearer ' + token,
        'Content-Type':'application/json',
        'PayPal-Request-Id':randomUUID()
      },
      body:JSON.stringify({
        intent:'CAPTURE',
        purchase_units:[{
          description:`Bella Capture — ${o.session} — ${o.package}`,
          amount:{
            currency_code:'EUR',
            value:amount.toFixed(2)
          }
        }],
        payment_source:{
          paypal:{
            experience_context:{
              return_url:origin + '/?gift=success',
              cancel_url:origin + '/?gift=cancel',
              user_action:'PAY_NOW'
            }
          }
        }
      })
    });

    const data = await response.json();

    if (!response.ok)
      throw Error('Création du paiement impossible');

    const approvalUrl = (data.links || []).find(
      x => x.rel === 'payer-action' || x.rel === 'approve'
    )?.href;

    if (!approvalUrl)
      throw Error('Lien PayPal indisponible');

    return reply(200,{orderId:data.id,approvalUrl});

  } catch(e) {
    return reply(400,{error:e.message});
  }
};
