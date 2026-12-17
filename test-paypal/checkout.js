(()=>{
const names='Portrait|Enfant|Famille|Grossesse|Bébé|Naissance|Anniversaire en studio|Bain de lait|Smash Cake|Séances à thème'.split('|');

const rates=[
[60,75,90],
[65,80,95],
[75,90,105],
[80,95,110],
[85,105,125],
[100,125,150],
[75,90,105],
[85,105,125],
[90,110,130],
[65,80,120]
];

const $=i=>document.getElementById(i);
const s=$('s'),p=$('p'),b=$('b'),m=$('m');
const v=i=>$(i).value;

const path=location.pathname.replace(/\/index\.html$/,'').replace(/\/+$/,'');

const live=path==='/bons-cadeaux'&&
location.hostname==='bella-capture-photography.netlify.app'&&
document.documentElement.dataset.paymentMode==='live';

const test=path==='/test-paypal';
const enabled=live||test;
const storageKey=live?'bellaOrderId':'testId';

m.setAttribute('aria-live','polite');

names.forEach(n=>s.add(new Option(n)));

const note=document.createElement('p');
note.style.cssText='color:#91644d;font-size:15px;margin:-6px 0 20px';
p.after(note);

function update(){

const theme=s.value==='Séances à thème';
const label=theme?'Magie':'Émotion';

p.options[1].textContent=label;
p.options[1].value=label;

const photos=theme?
['8 photos','13 photos','20 photos + livre 20 × 20 cm']:
['10 photos','15 photos','20 photos'];

note.textContent=photos[p.selectedIndex]+' incluses';

const price=rates[s.selectedIndex][p.selectedIndex];

$('t').textContent=price+' €';

b.textContent=live?
'Payer '+price+' € avec PayPal':
'Tester PayPal';

}

s.addEventListener('change',update);
p.addEventListener('change',update);

update();

b.disabled=!enabled;

m.textContent=enabled?'':'Paiements temporairement indisponibles.';

async function api(n,o){

const controller=new AbortController();
const timer=setTimeout(()=>controller.abort(),25000);

try{

const r=await fetch('/.netlify/functions/'+n,{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify(o),
signal:controller.signal
});

let data;

try{
data=await r.json();
}catch{
throw Error('Le serveur ne répond pas correctement.');
}

if(!r.ok)
throw Error(data.error||'Erreur serveur');

return data;

}finally{
clearTimeout(timer);
}
}

b.onclick=async()=>{

if(!enabled)return;

$('re').required=v('d')!=='acheteur';

if(!$('f').reportValidity())return;

b.disabled=true;
m.textContent='Connexion à PayPal…';

try{

const order={
session:s.value,
package:p.value,
name:v('n'),
giver:v('g'),
recipient:v('r'),
email:v('e'),
send:v('d'),
recipientEmail:v('re'),
message:v('w'),
cgvAccepted:$('acceptCGV').checked,
cgvVersion:'2026-12-17'
};

const d=await api('paypal-create',order);

if(!d.approvalUrl||!d.orderId)
throw Error('Lien PayPal indisponible');

const u=new URL(d.approvalUrl);

const valid=test?
/(^|\.)sandbox\.paypal\.com$/.test(u.hostname):
['paypal.com','www.paypal.com'].includes(u.hostname);

if(u.protocol!=='https:'||!valid)
throw Error('Lien PayPal invalide');

sessionStorage.setItem(storageKey,d.orderId);

location.href=u.href;

}catch(e){

m.textContent=e.name==='AbortError'?
'Connexion trop longue. Réessayez.':
(e.message||'Erreur inconnue');

b.disabled=false;

}
};

const q=new URLSearchParams(location.search);

if(q.get('gift')==='cancel'&&enabled){
sessionStorage.removeItem(storageKey);
m.textContent='Paiement annulé.';
}

if(q.get('gift')==='success'&&enabled){

b.disabled=true;
m.textContent='Vérification de votre paiement…';

(async()=>{

try{

const id=sessionStorage.getItem(storageKey);

if(!id||id!==q.get('token'))
throw Error('Confirmation en attente.');

const d=await api('paypal-capture',{orderId:id});

if(d.emailSent){

m.textContent='Merci ! Votre commande est confirmée et vos e-mails ont été envoyés.';

sessionStorage.removeItem(storageKey);

}else if(d.paid){

m.textContent='Paiement confirmé. Votre bon cadeau est en cours de traitement.';

}else{

m.textContent='Paiement en attente de confirmation.';

}

}catch(e){

m.textContent='Votre paiement doit être vérifié. Ne payez pas une seconde fois. Contact : bellacapturee@gmail.com';

}

})();

}

})();
