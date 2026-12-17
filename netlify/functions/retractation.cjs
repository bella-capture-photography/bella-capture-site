const { randomUUID } = require("node:crypto");
const { openStore } = require("./_gift-store.cjs");

exports.handler = async (event) => {
  const reply = (statusCode, body) => ({
    statusCode,
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(body)
  });

  if (event.httpMethod !== "POST") {
    return reply(405, {error: "Méthode refusée"});
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const nom = String(data.nom || "").trim();
    const email = String(data.email || "").trim();
    const date = String(data.date || "");
    const commande = String(data.commande || "");
    const prestation = String(data.prestation || "").trim();

    const contact = "bellacapturee@gmail.com";

    if (!nom || !email || !date || !prestation) {
      return reply(400, {error: "Informations manquantes"});
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || nom.length > 150 || email.length > 254
      || commande.length > 150 || prestation.length > 1000
      || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return reply(400, {error: "Informations invalides"});
    }

    // Sécurité temporaire pendant les tests
    if (email.toLowerCase() !== contact) {
      return reply(403, {error: "Mode test"});
    }

    const id = randomUUID();
    const reception = new Date();
    const store = await openStore(event);

    await store.setJSON("retractations/" + id, {
      nom, email, date, commande, prestation,
      reception: reception.toISOString()
    });

    const texte = `
Bonjour ${nom},

Bella Capture accuse réception de votre demande de rétractation.

Date et heure de réception :
${reception.toLocaleString("fr-FR", {
  timeZone: "Europe/Paris"
})}

Référence de la demande : ${id}
Date de commande : ${date}
Référence de commande : ${commande || "Non renseignée"}
Prestation concernée : ${prestation}

Nous allons examiner votre demande.

Sandra
Bella Capture Photography
`;

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "Bella Capture Photography",
            email: contact
          },
          to: [{email}],
          ...(email.toLowerCase() !== contact ? {bcc: [{email: contact}]} : {}),
          replyTo: {email: contact},
          subject: "Bella Capture - Accusé de rétractation",
          textContent: texte
        })
      }
    );

    if (!response.ok) {
      return reply(502, {error: "Envoi non confirmé"});
    }

    return reply(200, {success: true});

  } catch {
    return reply(500, {error: "Erreur serveur"});
  }
};
