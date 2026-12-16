(()=>{
const rates={'Portrait':[60,75,90],'Enfant':[65,80,95],'Famille':[75,90,105],'Grossesse':[80,95,110],'Bébé':[85,105,125],'Naissance':[100,125,150],'Anniversaire en studio':[75,90,105],'Bain de lait':[85,105,125],'Smash Cake':[90,110,130],'Séances à thème':[65,80,120]};
const $=id=>document.getElementById(id),s=$('s'),p=$('p'),b=$('b'),m=$('m');
Object.keys(rates).forEach(n=>s.add(new Option(n)));
s.onchange=p.onchange=()=>$('t').textContent=rates[s.value][p.selectedIndex]+' €';
s.onchange();b.disabled=false;m.textContent='';
async function api(n,o){
const r=await fetch('/.netlify/functions/'+n,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
const d=await r.json();if(!r.ok)throw Error(d.error||'Erreur');return d;
}
b.onclick=async()=>{
b.disabled=true;m.textContent='Connexion…';
try{
const order={session:s.value,package:p.value,name:'Test',email:'test@example.test',recipient:'Test',send:'acheteur'};
const d=await api('paypal-create',order),u=new URL(d.approvalUrl);
if(u.protocol!=='https:'||!/(^|\.)sandbox\.paypal\.com$/.test(u.hostname))throw Error('Sandbox obligatoire');
sessionStorage.setItem('test',JSON.stringify({order,orderId:d.orderId}));
location.href=u.href;
}catch(e){m.textContent=e.message;b.disabled=false}
};
const q=new URLSearchParams(location.search);
if(q.get('gift')==='cancel')m.textContent='Test annulé';
if(q.get('gift')==='success'){
b.disabled=true;
(async()=>{try{
const o=JSON.parse(sessionStorage.getItem('test'));
if(!o||o.orderId!==q.get('token'))throw Error('Commande introuvable');
const d=await api('paypal-capture',o);if(!d.paid)throw Error('Non confirmé');
m.textContent=d.emailSent?'Paiement confirmé, PDF envoyé !':'Paiement confirmé, erreur envoi : '+(d.error||'En attente');
sessionStorage.removeItem('test');
}catch(e){m.textContent=e.message}})();
}
})();
