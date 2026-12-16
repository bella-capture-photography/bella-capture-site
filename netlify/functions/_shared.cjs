const RATES={'Portrait':[60,75,90],Enfant:[65,80,95],Famille:[75,90,105],Grossesse:[80,95,110],'Bébé':[85,105,125],Naissance:[100,125,150],'Anniversaire en studio':[75,90,105],'Bain de lait':[85,105,125],'Smash Cake':[90,110,130],'Séances à thème':[65,80,120]};
const PACKAGES=['Douceur','Émotion','Souvenir'];
function validate(o){
const p=o?.session==='Séances à thème'?['Douceur','Magie','Souvenir']:PACKAGES;
if(!o||!Object.hasOwn(RATES,o.session)||!p.includes(o.package))throw Error('Prestation invalide');
for(const k of ['name','email','recipient'])if(typeof o[k]!=='string'||!o[k].trim()||o[k].length>160)throw Error('Formulaire incomplet');
const em=x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x||'');
if(!em(o.email)||!['acheteur','beneficiaire','deux'].includes(o.send)||(o.send!=='acheteur'&&!em(o.recipientEmail)))throw Error('Adresse ou destinataire invalide');
if((o.message||'').length>500)throw Error('Message trop long');
return RATES[o.session][p.indexOf(o.package)];
}async function accessToken(){
const {PAYPAL_CLIENT_ID:i,PAYPAL_CLIENT_SECRET:s,PAYPAL_MODE:m}=process.env;
if(!i||!s)throw Error('PayPal non configuré');
const base='https://api-m'+(m==='live'?'':'.sandbox')+'.paypal.com';
const r=await fetch(base+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(i+':'+s).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'});
const d=await r.json();if(!r.ok)throw Error('Authentification PayPal impossible');return {base,token:d.access_token};
}
const reply=(statusCode,d)=>({statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(d)});
module.exports={RATES,PACKAGES,validate,accessToken,reply};
