const RATES = {
  'Portrait': [60,75,90],
  'Enfant': [65,80,95],
  'Famille': [75,90,105],
  'Grossesse': [80,95,110],
  'Bébé': [85,105,125],
  'Naissance': [100,125,150],
  'Anniversaire en studio': [75,90,105],
  'Bain de lait': [85,105,125],
  'Smash Cake': [90,110,130],
  'Séances à thème': [65,80,120]
};

const PACKAGES = ['Douceur','Émotion','Souvenir'];

function validate(o) {
  if (!o || !Object.hasOwn(RATES,o.session) || !PACKAGES.includes(o.package))
    throw Error('Prestation invalide');

  for (const k of ['name','email','recipient'])
    if (typeof o[k] !== 'string' || !o[k].trim() || o[k].length > 160)
      throw Error('Formulaire incomplet');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email))
    throw Error('Adresse e-mail invalide');

  if (!['acheteur','beneficiaire','deux'].includes(o.send))
    throw Error('Destinataire invalide');

  if (o.send !== 'acheteur' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.recipientEmail || ''))
    throw Error('E-mail du bénéficiaire invalide');

  if ((o.message || '').length > 500)
    throw Error('Message trop long');

  return RATES[o.session][PACKAGES.indexOf(o.package)];
}

async function accessToken() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET)
    throw Error('PayPal non configuré');

  const base = process.env.PAYPAL_MODE === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';

  const auth = Buffer.from(
    process.env.PAYPAL_CLIENT_ID + ':' + process.env.PAYPAL_CLIENT_SECRET
  ).toString('base64');

  const r = await fetch(base + '/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + auth,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  const d = await r.json();
  if (!r.ok) throw Error('Authentification PayPal impossible');
  return {base, token: d.access_token};
}

const reply = (status,data) => ({
  statusCode: status,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store'
  },
  body: JSON.stringify(data)
});

module.exports = {RATES,PACKAGES,validate,accessToken,reply};
