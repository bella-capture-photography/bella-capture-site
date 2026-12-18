const f=require('fs'),p='public/',s='test-paypal/',e=process.env;
const prod=e.CONTEXT==='production',live=prod&&e.PAYPAL_MODE==='live'&&e.BELLA_LIVE_ENABLED==='true';
const t=prod?'bons-cadeaux/':s,mode=live?'live':prod?'disabled':'sandbox';
const n=live?'':prod?'Commandes bientôt disponibles':'Mode test — aucun paiement réel';
const read=x=>f.readFileSync(x,'utf8'),write=(x,h)=>f.writeFileSync(p+x,h);
const pages=['mentions-legales','cgv','confidentialite','retractation'],labels=['Mentions légales','CGV','Confidentialité','Rétractation'];

f.mkdirSync(p+t,{recursive:true});

let h=read('index.html').replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');

const giftStyle=`<style>
#bons-cadeaux{
padding:80px 20px;
background:linear-gradient(145deg,#fff9f3,#f3e7df);
text-align:center;
position:relative;
overflow:hidden
}
#bons-cadeaux .gift-wrap{
max-width:950px;
margin:auto
}
#bons-cadeaux .gift-kicker{
letter-spacing:.22em;
text-transform:uppercase;
font-size:12px;
color:#946d5c
}
#bons-cadeaux h2{
font-size:clamp(32px,5vw,58px);
margin:14px 0;
color:#6b453a
}
#bons-cadeaux .gift-intro{
max-width:590px;
margin:0 auto 25px;
color:#725c53;
line-height:1.7
}
#bons-cadeaux .gift-box{
display:block;
width:max-content;
margin:10px auto 22px;
text-decoration:none;
font-size:86px;
line-height:1.2;
animation:giftFloat 3s ease-in-out infinite;
filter:drop-shadow(0 13px 10px #9b736544)
}
@keyframes giftFloat{
50%{translate:0 -10px}
}
#bons-cadeaux .gift-box:hover{
transform:rotate(-8deg) scale(1.09)
}
#bons-cadeaux .gift-button{
display:inline-block;
background:#885c4c;
color:white;
text-decoration:none;
border-radius:35px;
padding:14px 27px;
font:inherit;
transition:transform .25s,background .25s
}
#bons-cadeaux .gift-button:hover{
background:#694335;
transform:translateY(-3px)
}
#bons-cadeaux .gift-note{
margin-top:16px;
font-size:14px;
color:#725c53
}
@media(max-width:600px){
#bons-cadeaux{padding:58px 15px}
}
@media(prefers-reduced-motion:reduce){
#bons-cadeaux .gift-box{animation:none}
}
</style>`;

const gift=`<section id="bons-cadeaux" aria-labelledby="gift-title">
<div class="gift-wrap">
<div class="gift-kicker">Bella Capture · Une attention qui reste</div>
<h2 id="gift-title">Offrez des souvenirs ♡</h2>
<p class="gift-intro">Un sourire, un regard, un moment précieux… Offrez une séance photo à ceux que vous aimez.</p>
<a class="gift-box" aria-label="Découvrir les coffrets cadeaux" href="/${t}">🎁</a>
<a class="gift-button" href="/${t}">Choisir un coffret cadeau ♡</a>
<p class="gift-note">Bon cadeau valable 12 mois, envoyé par e-mail.</p>
${n?'<p>'+n+'</p>':''}
</div>
</section>`;

const mark='<section class="section" id="portfolio">';

if(!h.includes(mark))
throw Error('Section portfolio introuvable');

h=h.replace('</head>',giftStyle+'</head>').replace(mark,gift+mark);

h=h.replace('</body>',`<div style="padding:25px;text-align:center">${pages.map((x,i)=>`<a style="margin:8px;color:#40372e" href="/${x}.html">${labels[i]}</a>`).join(' ')}</div></body>`);

write('index.html',h);

let a=read(s+'index.html').replace('<html lang="fr">',`<html lang="fr" data-payment-mode="${mode}">`).replace('</style>',read('gift-style.css')+'</style>').replace('<h1>','<a class="gift-back" href="/">← Retour au site</a><h1>').replace('</h1>',`</h1><p class="gift-test">${n}</p>`).replace(/(?:\/test-paypal\/)?checkout\.js[^"']*/,'/'+t+'checkout.js?v='+Date.now());

write(t+'index.html',a);

f.copyFileSync(s+'checkout.js',p+t+'checkout.js');

for(const x of pages)write(x+'.html',read(x+'.html'));

if(prod)f.rmSync(p+'_headers',{force:true});
else write('_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');

f.writeFileSync('netlify/gift-terms.cjs','module.exports='+JSON.stringify
