const { validate, accessToken, reply } = require('./_shared.cjs');
const { saveOrder } = require('./_gift-store.cjs');
const { randomUUID } = require('node:crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return reply(405, { error: 'Méthode interdite' });
  }
  try {
    if (process.env.PAYPAL_MODE !== 'sandbox') {
      throw Error('Mode test obligatoire');
    }

    const o = JSON.parse(event.body || '{}');
    if (o.cgvAccepted !== true || o.cgvVersion !== '2026-12-17') {
      throw Error('Vous devez accepter les conditions générales de vente.');
    }
    o.cgvAcceptedAt = new Date().toISOString();

    const amount = validate(o);
    if (o.giver && (typeof o.giver !== 'string' || o.giver.length > 160)) {
      throw Error('Nom invalide');
    }
    if (o.message && typeof o.message !== 'string') {
      throw Error('Message invalide');
    }

    const { base, token } = await accessToken();
    const origin = process.env.SITE_URL;
    const purchase = {
      intent: 'CAPTURE',
      purchase_units: [{
        description: 'Bella Capture - ' + o.session + ' - ' + o.package,
        amount: { currency_code: 'EUR', value: amount.toFixed(2) }
      }],
      payment_source: {
        paypal: {
          experience_context: {
            return_url: origin + '/?gift=success',
            cancel_url: origin + '/?gift=cancel',
            user_action: 'PAY_NOW'
          }
        }
      }
    };
    const r = await fetch(base + '/v2/checkout/orders', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        'PayPal-Request-Id': randomUUID()
      },
      body: JSON.stringify(purchase)
    });

    const d = await r.json();
    if (!r.ok) throw Error('Création du paiement impossible');

    const approvalUrl = d.links?.find(x =>
      x.rel === 'payer-action' || x.rel === 'approve'
    )?.href;
    if (!approvalUrl || !d.id) throw Error('Lien PayPal indisponible');

    await saveOrder(event, d.id, o, amount);
    return reply(200, { orderId: d.id, approvalUrl });
  } catch (e) {
    return reply(400, { error: e.message });
  }
};
