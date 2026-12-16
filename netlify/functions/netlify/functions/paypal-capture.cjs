const {validate,accessToken,reply} = require('./_shared.cjs');

exports.handler = async event => {
  if (event.httpMethod !== 'POST')
    return reply(405,{error:'Méthode interdite'});

  try {
    const {orderId,order} = JSON.parse(event.body || '{}');
    const amount = validate(order);

    if (!/^[A-Z0-9]{10,30}$/.test(orderId || ''))
      throw Error('Commande invalide');

    const {base,token} = await accessToken();

    const url = base + '/v2/checkout/orders/' +
      encodeURIComponent(orderId);

    const get = await fetch(url,{
      headers:{Authorization:'Bearer ' + token}
    });

    const original = await get.json();

    if (!get.ok)
      throw Error('Commande PayPal introuvable');

    const unit = original.purchase_units?.[0];

    if (unit?.amount?.currency_code !== 'EUR' ||
        Number(unit.amount.value) !== amount)
      throw Error('Montant de la commande incorrect');

    const r = await fetch(url + '/capture',{
      method:'POST',
      headers:{
        Authorization:'Bearer ' + token,
        'Content-Type':'application/json',
        'PayPal-Request-Id':'capture-' + orderId
      },
      body:'{}'
    });

    const data = await r.json();

    if (!r.ok && data.name !== 'ORDER_ALREADY_CAPTURED')
      throw Error('Capture du paiement impossible');

    const check = await fetch(url,{
      headers:{Authorization:'Bearer ' + token}
    });

    const verified = await check.json();

    const capture = verified.purchase_units?.[0]
      ?.payments?.captures?.[0];

    if (capture?.status !== 'COMPLETED' ||
        capture.amount?.currency_code !== 'EUR' ||
        Number(capture.amount.value) !== amount)
      throw Error('Paiement non encore confirmé');

    return reply(200,{
      paid:true,
      emailSent:false,
      orderId
    });

  } catch(e) {
    return reply(400,{error:e.message});
  }
};
