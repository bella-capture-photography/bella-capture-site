const f=require('fs'),p='public/',s='test-paypal/',e=process.env;
const prod=e.CONTEXT==='production',live=prod&&e.PAYPAL_MODE==='live'&&e.BELLA_LIVE_ENABLED==='true';
const t=prod?'bons-cadeaux/':s,mode=live?'live':prod?'disabled':'sandbox';
const n=live?'':prod?'Commandes bientôt disponibles':'Mode test — aucun paiement réel';
const read=x=>f.readFileSync(x,'utf8'),write=(x,h)=>f.writeFileSync(p+x,h);
const pages=['mentions-legales','cgv','confidentialite','retractation'],labels=['Mentions légales','CGV','Confidentialité','Rétractation'];
f.mkdirSync(p+t,{recursive:true});
let h=read('index.html').replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');
const gift=`<section id="bons-cadeaux" style="text-align:center;padding:65px 20px;background:linear-gradient(145deg,#fff9f3,#f3e7df)">
<style>
@keyframes giftFloat{50%{transform:translateY(-10px)}}
.bc-gift{display:block;width:max-content;margin:20px auto;font-size:86px;text-decoration:none;animation:giftFloat 3s ease-in-out infinite}
.bc-gift-btn{display:inline-block;background:#885c4c;color:white;text-decoration:none;padding:14px 27px;border-radius:35px}
.bc-gift-btn:hover{background:#694335}
@media(prefers-reduced-motion:reduce){.bc-gift{animation:none}}
</style>
#actualite{
padding:40px 4%;
background:#faf4ed
}
#actualite .featured-inner{
display:grid;
grid-template-columns:58% 42%;
gap:0;
align-items:stretch;
background:#38251e;
border-radius:8px;
overflow:hidden
}
#actualite .featured-photo{
width:100%;
height:100%;
min-height:440px;
object-fit:cover;
object-position:center
}
#actualite .featured-copy{
position:relative;
z-index:1;
align-self:center;
margin:25px 22px 25px -25px;
padding:35px 20px;
background:linear-gradient(145deg,#fff8eb,#f3e5d4);
border:3px double #c5a27c;
box-shadow:0 12px 30px #0003;
text-align:center
}
#actualite .eyebrow{
display:inline-block;
background:#9e4e53;
color:white;
padding:13px 22px;
font-size:13px;
font-weight:bold;
letter-spacing:2px;
clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%)
}
#actualite h2{
font-size:clamp(28px,3.8vw,48px);
color:#51352b;
line-height:1.15
}
#actualite .btn{
background:#9e4e53;
color:white
}
@media(max-width:760px){
#actualite .featured-inner{
grid-template-columns:1fr
}
#actualite .featured-photo{
height:auto;
min-height:0;
max-height:none
}
#actualite .featured-copy{
margin:-18px 14px 14px;
padding:25px 15px
}
}
<p style="letter-spacing:2px;font-size:12px;color:#946d5c">BELLA CAPTURE · UNE ATTENTION QUI RESTE</p>
<h2 style="font-size:clamp(32px,5vw,58px);color:#6b453a;margin:15px 0">Offrez des souvenirs ♡</h2>
<p style="max-width:590px;margin:auto;color:#725c53;line-height:1.7">Un sourire, un regard, un moment précieux… Offrez une séance photo à ceux que vous aimez.</p>
<a class="bc-gift" href="/${t}" aria-label="Découvrir les coffrets cadeaux">🎁</a>
<a class="bc-gift-btn" href="/${t}">Choisir un coffret cadeau ♡</a>
<p style="font-size:14px;margin-top:18px">Bon cadeau valable 12 mois, envoyé par e-mail.</p>
<p>${n}</p>
</section>`;
const mark='<section class="section" id="portfolio">';
if(!h.includes(mark))throw Error('Portfolio introuvable');
h=h.replace(mark,gift+mark);
h=h.replace('</body>',`<div style="padding:25px;text-align:center">${pages.map((x,i)=>`<a style="margin:8px;color:#40372e" href="/${x}.html">${labels[i]}</a>`).join(' ')}</div></body>`);
write('index.html',h);
let a=read(s+'index.html').replace('<html lang="fr">',`<html lang="fr" data-payment-mode="${mode}">`).replace('</style>',read('gift-style.css')+'</style>').replace('<h1>','<a class="gift-back" href="/">← Retour au site</a><h1>').replace('</h1>',`</h1><p class="gift-test">${n}</p>`).replace(/(?:\/test-paypal\/)?checkout\.js[^"']*/,'/'+t+'checkout.js?v='+Date.now());
write(t+'index.html',a);
f.copyFileSync(s+'checkout.js',p+t+'checkout.js');
for(const x of pages)write(x+'.html',read(x+'.html'));
if(prod)f.rmSync(p+'_headers',{force:true});else write('_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');
f.writeFileSync('netlify/gift-terms.cjs','module.exports='+JSON.stringify({version:'2026-12-17',html:read('cgv.html')})+';');
for(const x of [...f.readdirSync('netlify/functions',{recursive:true}).filter(x=>/\.(cjs|js|mjs)$/.test(x)).map(x=>'netlify/functions/'+x),'netlify/gift-terms.cjs',s+'checkout.js'])require('node:child_process').execFileSync(process.execPath,['--check',x],{stdio:'inherit'});
console.log('BC OK',mode);
