const f=require('fs'),p='public/',t='test-paypal/';
const {execFileSync}=require('node:child_process');

let h=f.readFileSync('index.html','utf8');

h=h.replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');
h=h.replace('<section class="section center" id="contact">','<section class="section center" id="bons-cadeaux" style="background:#f5e8dc;padding:70px 6%"><h2>Offrez de précieux souvenirs</h2><p>Bon cadeau personnalisé, envoyé par e-mail et valable 12 mois.</p><a class="btn" href="/test-paypal/">Offrir une séance photo</a><p>Version de test : aucun paiement réel.</p></section>$&');

f.mkdirSync(p+t,{recursive:true});

h=h.replace('</body>',`<div style="background:#faf8f4;text-align:center;padding:25px;display:flex;flex-wrap:wrap;justify-content:center;gap:15px;font-size:14px;">
<a href="/mentions-legales.html" style="color:#40372e">Mentions légales</a>
<a href="/cgv.html" style="color:#40372e">CGV</a>
<a href="/confidentialite.html" style="color:#40372e">Confidentialité</a>
<a href="/retractation.html" style="color:#40372e">Rétractation</a>
</div></body>`);

f.writeFileSync(p+'index.html',h);

let a=f.readFileSync(t+'index.html','utf8');
a=a.replace('</style>',f.readFileSync('gift-style.css','utf8')+'</style>').replace('<h1>','<a class="gift-back" href="/">← Retour au site</a><h1>').replace('</h1>','</h1><p class="gift-test">Mode test — aucun paiement réel</p>');
a=a.replace(/checkout\.js[^"']*/,'checkout.js?v='+Date.now());

f.writeFileSync(p+t+'index.html',a);
f.copyFileSync(t+'checkout.js',p+t+'checkout.js');

for(const file of ['cgv.html','mentions-legales.html','retractation.html','confidentialite.html']){
f.copyFileSync(file,p+file);
}

const terms={version:'2026-12-17',html:f.readFileSync('cgv.html','utf8')};
f.writeFileSync('netlify/gift-terms.cjs','module.exports='+JSON.stringify(terms)+';\n');

const files=f.readdirSync('netlify/functions',{recursive:true}).filter(x=>/\.(cjs|js|mjs)$/.test(x)).map(x=>'netlify/functions/'+x);

for(const file of [...files,'netlify/gift-terms.cjs','test-paypal/checkout.js']){
execFileSync(process.execPath,['--check',
