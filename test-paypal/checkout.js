(()=>{
const names='Portrait|Enfant|Famille|Grossesse|Bébé|Naissance|Anniversaire en studio|Bain de lait|Smash Cake|Séances à thème'.split('|');
const rates=[[60,75,90],[65,80,95],[75,90,105],[80,95,110],[85,105,125],[100,125,150],[75,90,105],[85,105,125],[90,110,130],[65,80,120]];

const $=i=>document.getElementById(i);
const s=$('s'),p=$('p'),b=$('b'),m=$('m');
const v=i=>$(i).value;

names.forEach(n=>s.add(new Option(n)));

s.onchange=p.onchange=()=>{
$('t').textContent=rates[s.selectedIndex][p.selectedIndex]+' €';
};

s.onchange();
b.disabled=false;
m.textContent='';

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

const raw=await r.text();

if(!r.ok){

let detail=raw.slice(0,600);

try{
const err=JSON.parse(raw);
detail=err.error||err.errorMessage||err.message||detail;
}catch{}

throw Error('HTTP '+r.status+'\n'+detail);

}

return JSON.parse(raw);

}finally{
clearTimeout(timer);
}

}

b.onclick=async()=>{

$('re').required=v('d')!=='acheteur';

if(!$('f').reportValidity())return;

b.disabled=true;
m.textContent='Connexion…';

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

if(u.protocol!=='https:'||!/(^|\.)sandbox\.paypal\.com$/.test(u.hostname))
throw Error('Sandbox obligatoire');

sessionStorage.setItem('testId',d.orderId);
location.href=u.href;

}catch(e){

m.textContent=e.message||'Erreur inconnue';
b.disabled=false;
alert(m.textContent);

}

};

const q=new URLSearchParams(location.search);

if(q.get('gift')==='success'){

b.disabled=true;

(async()=>{

try{

const id=sessionStorage.getItem('testId');

if(!id||id!==q.get('token'))
throw Error('Commande introuvable');

const d=await api('paypal-capture',{orderId:id});

m.textContent=d.emailSent?'PDF envoyé !':(d.error||'En attente');

sessionStorage.removeItem('testId');

}catch(e){

m.textContent=e.message;
alert(e.message);

}

})();

}

})();

(()=>{

const s=document.getElementById('s');
const p=document.getElementById('p');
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

}

s.addEventListener('change',update);
p.addEventListener('change',update);

update();

})();
