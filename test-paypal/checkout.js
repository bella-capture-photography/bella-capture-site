(()=>{
const names='Portrait|Enfant|Famille|Grossesse|Bébé|Naissance|Anniversaire en studio|Bain de lait|Smash Cake|Séances à thème'.split('|');
const rates=[[60,75,90],[65,80,95],[75,90,105],[80,95,110],[85,105,125],[100,125,150],[75,90,105],[85,105,125],[90,110,130],[65,80,120]];
const $=i=>document.getElementById(i),s=$('s'),p=$('p'),b=$('b'),m=$('m'),v=i=>$(i).value;
names.forEach(n=>s.add(new Option(n)));
s.onchange=p.onchange=()=>$('t').textContent=rates[s.selectedIndex][p.selectedIndex]+' €';
s.onchange();b.disabled=false;m.textContent='';
async function api(n,o){
const r=await fetch('/.netlify/functions/'+n,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
const d=await r.json();if(!r.ok)throw Error(d.error);return d;
}
b.onclick=async()=>{
$('re').required=v('d')!=='acheteur';
if(!$('f').reportValidity())return;
b.disabled=true;m.textContent='Connexion…';
try{
const order={session:s.value,package:p.value,name:v('n'),giver:v('g'),recipient:v('r'),email:v('e'),send:v('d'),recipientEmail:v('re'),message:v('w')};
const d=await api('paypal-create',order),u=new URL(d.approvalUrl);
if(u.protocol!=='https:'||!/(^|\.)sandbox\.paypal\.com$/.test(u.hostname))throw Error('Sandbox obligatoire');
sessionStorage.setItem('testId',d.orderId);location.href=u.href;
}catch(e){m.textContent=e.message;b.disabled=false}
};
const q=new URLSearchParams(location.search);
if(q.get('gift')==='success'){
b.disabled=true;
(async()=>{try{
const id=sessionStorage.getItem('testId');
if(!id||id!==q.get('token'))throw Error('Commande introuvable');
const d=await api('paypal-capture',{orderId:id});
m.textContent=d.emailSent?'PDF envoyé !':(d.error||'En attente');
sessionStorage.removeItem('testId');
}catch(e){m.textContent=e.message}})();
}
})();
