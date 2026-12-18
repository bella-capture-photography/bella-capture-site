const f=require('fs'),p='public/',s='test-paypal/',e=process.env;
const prod=e.CONTEXT==='production',live=prod&&e.PAYPAL_MODE==='live'&&e.BELLA_LIVE_ENABLED==='true';
const t=prod?'bons-cadeaux/':s,m=live?'live':prod?'disabled':'sandbox';
const n=live?'':prod?'Commandes bientôt disponibles':'Mode test — aucun paiement réel';
const r=x=>f.readFileSync(x,'utf8'),w=(x,h)=>f.writeFileSync(p+x,h);
const pages=['mentions-legales','cgv','confidentialite','retractation'],labels=['Mentions légales','CGV','Confidentialité','Rétractation'];

f.mkdirSync(p+t,{recursive:true});

let h=r('index.html').replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');

h=h.replace(/<a\b[^>]*id="featuredLink"[^>]*>[\s\S]*?<\/a>/,`<p>Pour connaître les disponibilités et réserver votre séance, contactez-moi.</p>
<a class="btn" href="#contact">Réserver ma séance ♡</a>
<a id="featuredLink" href="#portfolio" hidden></a>`);

const css=`<style>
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
overflow:hidden;
border-radius:8px
}
#actualite .featured-photo{
width:100%;
height:100%;
min-height:440px;
object-fit:cover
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
letter-spacing:1px;
clip-path:polygon(0 0,100% 0,95% 50%,100% 100%,0 100%,5% 50%)
}
#actualite h2{
font-size:clamp(28px,3.8vw,48px);
color:#51352b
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
#bons-cadeaux{
text-align:center;
padding:65px 20px;
background:linear-gradient(145deg,#fff9f3,#f3e7df)
}
.bc-gift{
display:block;
width:max-content;
margin:20px auto;
font-size:86px;
text-decoration:none;
animation:giftFloat 3s ease-in-out infinite
}
.bc-gift-btn{
display:inline-block;
background:#885c4c;
color:white;
text-decoration:none;
padding:14px 27px;
border-radius:35px
}
.bc-gift-btn:hover{
background:#694335
}
@keyframes giftFloat{
50%{transform:translateY(-10px)}
}
@media(prefers-reduced-motion:reduce){
.bc-gift{animation:none}
}
@media(max-width:760px){
.wow-copy{
width:100%;
max-width:100%;
min-width:0;
padding-left:5%;
padding-right:5%;
}
.wow-script{
font-size:clamp(28px,12.5vw,76px)!important;
white-space:nowrap;
}
.wow-kicker{
white-space:normal;
letter-spacing:2px;
}
}
.hero{
background:linear-gradient(125deg,#fff9f0,#f5e3d5)!important;
}
.hero:before{
display:none;
}
.wow-hero{
display:grid;
grid-template-columns:minmax(0,45fr) minmax(0,55fr);
min-height:0;
padding:55px 6% 85px;
background:transparent!important;
align-items:center;
}
.wow-photos{
grid-column:2;
grid-row:1;
width:100%;
max-width:none;
height:auto;
aspect-ratio:1;
filter:none;
isolation:isolate;
}
.wow-photos:before{
content:'';
position:absolute;
inset:-12px 12px 0 -12px;
background:#edc4b0;
border-radius:24px;
transform:rotate(3deg);
}
.wow-photos .wow-main{
inset:auto!important;
width:100%;
height:100%;
margin:0;
border-radius:24px;
box-shadow:0 20px 50px #70452d22;
}
.wow-photos .wow-main img{
object-fit:contain!important;
object-position:center!important;
}
.wow-copy{
grid-column:1;
grid-row:1;
width:calc(100% + 45px);
max-width:none;
margin:0;
padding:40px 32px;
text-align:left;
border-radius:24px;
background:linear-gradient(135deg,#fffaf3,#faf0e3)!important;
box-shadow:0 16px 40px #70452d15;
}
.wow-copy .wow-script{
font-size:clamp(40px,6vw,105px)!important;
white-space:nowrap;
}
.wow-copy p{
margin:15px 0;
}
.wow-copy .wow-flourish{
font-size:32px;
margin:15px 0;
}
.wow-photos,.wow-copy{
animation:bcArrival .9s ease both;
}
@keyframes bcArrival{
from{opacity:0;transform:translateY(15px)}
to{opacity:1;transform:translateY(0)}
}
@media(max-width:600px){
.wow-hero{
display:flex;
flex-direction:column;
padding:25px 6% 80px;
gap:22px;
}
.wow-photos{
width:100%;
max-width:560px;
height:auto;
aspect-ratio:1;
}
.wow-photos:before{
inset:5px -5px -5px 5px;
transform:none;
}
.wow-copy{
width:100%;
max-width:560px;
margin:0;
padding:25px 12px 35px;
text-align:center;
}
.wow-copy .wow-script{
font-size:clamp(25px,11vw,70px)!important;
}
.wow-copy p{
margin:15px auto;
}
.wow-copy .wow-kicker{
white-space:normal;
}
.wow-copy .wow-subbrand{
letter-spacing:3px;
}
}
@media(prefers-reduced-motion:reduce){
.wow-photos,.wow-copy{
animation:none;
}
}
@media(min-width:601px){
.wow-hero{
grid-template-columns:minmax(0,38fr) minmax(0,62fr);
padding:35px 4% 70px;
}
.wow-copy{
width:calc(100% + 6vw);
padding:clamp(16px,3vw,45px);
}
.wow-copy .wow-script{
font-size:clamp(30px,5.8vw,100px)!important;
}
.wow-copy .wow-kicker,
.wow-copy .wow-flourish{
display:none;
}
.wow-copy .wow-subbrand:after{
content:'';
display:block;
width:65px;
height:1px;
background:#c47d68;
margin:20px 0;
}
.hero .wow-copy h1{
font-size:clamp(18px,2.7vw,40px)!important;
line-height:1.3!important;
}
.wow-copy p{
font-size:clamp(12px,1.3vw,18px)!important;
line-height:1.55!important;
}
.wow-button{
padding:12px 20px;
margin-top:12px;
}
.wow-photos{
width:100%;
aspect-ratio:1;
}
}
</style>`;
const gift=`<section id="bons-cadeaux">
<p style="font-size:12px;letter-spacing:2px">BELLA CAPTURE · UNE ATTENTION QUI RESTE</p>
<h2 style="font-size:clamp(32px,5vw,58px);color:#6b453a">Offrez des souvenirs ♡</h2>
<p style="max-width:590px;margin:auto">Un sourire, un regard, un moment précieux… Offrez une séance photo à ceux que vous aimez.</p>
<a class="bc-gift" href="/${t}" aria-label="Découvrir les coffrets cadeaux">🎁</a>
<a class="bc-gift-btn" href="/${t}">Choisir un coffret cadeau ♡</a>
<p style="font-size:14px;margin-top:18px">Bon cadeau valable 12 mois, envoyé par e-mail.</p>
<p>${n}</p>
</section>`;

const mark='<section class="section" id="portfolio">';

if(!h.includes(mark))
throw Error('Portfolio introuvable');

h=h.replace('</head>',css+'</head>').replace(mark,gift+mark);

h=h.replace('</body>',`<div style="text-align:center;padding:25px">${pages.map((x,i)=>`<a style="margin:8px;color:#40372e" href="/${x}.html">${labels[i]}</a>`).join(' ')}</div></body>`);

const hero=/(<div[^>]*class="wow-main"[^>]*>\s*)<img[^>]*>/i;

if(!hero.test(h))
throw Error('Photo principale introuvable');

h=h.replace(hero,'$1<img src="/file_00000000d3188210a3d350f8b0acccb8.png" alt="Portrait Bella Capture"/>');
h=h.replace("'Enfance':'8288'","'Enfance':'8429'");
w('index.html',h);

let a=r(s+'index.html')
.replace('<html lang="fr">',`<html lang="fr" data-payment-mode="${m}">`)
.replace('</style>',r('gift-style.css')+'</style>')
.replace('<h1>','<a class="gift-back" href="/">← Retour au site</a><h1>')
.replace('</h1>',`</h1><p class="gift-test">${n}</p>`)
.replace(/(?:\/test-paypal\/)?checkout\.js[^"']*/,'/'+t+'checkout.js?v='+Date.now());

w(t+'index.html',a);

f.copyFileSync(s+'checkout.js',p+t+'checkout.js');

for(const x of pages)
w(x+'.html',r(x+'.html'));

if(prod)
f.rmSync(p+'_headers',{force:true});
else
w('_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');

f.writeFileSync(
'netlify/gift-terms.cjs',
'module.exports='+JSON.stringify({
version:'2026-12-17',
html:r('cgv.html')
})+';'
);

for(const x of [
...f.readdirSync('netlify/functions',{recursive:true})
.filter(x=>/\.(cjs|js|mjs)$/.test(x))
.map(x=>'netlify/functions/'+x),
'netlify/gift-terms.cjs',
s+'checkout.js'
]){
require('node:child_process').execFileSync(
process.execPath,['--check',x],{stdio:'inherit'}
);
}

console.log('BC OK',m);
