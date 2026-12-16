const fs=require('fs');
let html=fs.readFileSync('index.html','utf8');
html=html.replace('</nav>','<a href="#bons-cadeaux">Bons cadeaux</a></nav>');
const section=`<section class="section center" id="bons-cadeaux" style="background:#f5e8dc;padding:70px 6%">
<h2>Offrez de précieux souvenirs</h2>
<p>Une séance photo à offrir à ceux que vous aimez.</p>
<p>Bon cadeau personnalisé, envoyé par e-mail et valable 12 mois.</p>
<a class="btn" href="/test-paypal/">Offrir une séance photo</a>
<p>Version de test : aucun paiement réel.</p>
</section>`;
html=html.replace('<section class="section center" id="contact">',section+'<section class="section center" id="contact">');
fs.mkdirSync('public/test-paypal',{recursive:true});
fs.writeFileSync('public/index.html',html);
let form=fs.readFileSync('test-paypal/index.html','utf8');
form=form.replace('</style>',fs.readFileSync('gift-style.css','utf8')+'</style>');
form=form.replace('<h1>','<a class="gift-back" href="/">← Retour au site</a><h1>');
form=form.replace('</h1>','</h1><p class="gift-test">Bon cadeau — Mode test, aucun paiement réel</
