const RATES={'Portrait':[60,75,90],Enfant:[65,80,95],Famille:[75,90,105],Grossesse:[80,95,110],'Bébé':[85,105,125],Naissance:[100,125,150],'Anniversaire en studio':[75,90,105],'Bain de lait':[85,105,125],'Smash Cake':[90,110,130],'Séances à thème':[65,80,120]};
const PACKAGES=['Douceur','Émotion','Souvenir'];

function validate(o){
const p=o?.session==='Séances à thème'?['Douceur','Magie','Souvenir']:PACKAGES;
if(!o||!Object.hasOwn(RATES,o.session)||!p.includes(o.package))throw Error('Prestation invalide');
for(const k of ['name','email','recipient'])if(typeof o[k]!=='string'||!o[k].trim()||o[k].length>160)throw Error('Formulaire incomplet');
const em=x=>typeof x==='string'&&x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
if(!em(o.email)||!['acheteur','beneficiaire','deux'].includes(o.send)||(o.send!=='acheteur'&&!em(o.recipientEmail)))throw Error('Adresse ou destinataire invalide');
if(o.message!=null&&(typeof o.message!=='string'||o.message.length>500))throw Error('Message invalide');
return RATES[o.session][p.indexOf(o.package)];
}

function getMode(){
const m=process.env.PAYPAL_MODE;
if(m==='sandbox')return m;
if(m==='live'&&process.env.BELLA_LIVE_ENABLED==='true')return m;
throw Error('Paiements désactivés');
}

function siteUrl(){
return getMode()==='live'?'https://bella-capture-photography.netlify.app/bons-cadeaux':process.env.SITE_URL;
}

function webhookId(){
return getMode()==='live'?process.env.PAYPAL_LIVE_WEBHOOK_ID:process.env.PAYPAL_WEBHOOK_ID;
}

async function accessToken(){
const live=getMode()==='live';
const i=live?process.env.PAYPAL_LIVE_CLIENT_ID:process.env.PAYPAL_CLIENT_ID;
const s=live?process.env.PAYPAL_LIVE_CLIENT_SECRET:process.env.PAYPAL_CLIENT_SECRET;
if(!i||!s)throw Error('PayPal non configuré');
const base=live?'https://api-m.paypal.com':'https://api-m.sandbox.paypal.com';
const r=await fetch(base+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(i+':'+s).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
const d=await r.json();
if(!r.ok||!d.access_token)throw Error('Authentification PayPal impossible');
return {base,token:d.access_token};
}

const reply=(statusCode,d)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(d)});

module.exports={RATES,PACKAGES,validate,getMode,siteUrl,webhookId,accessToken,reply};
