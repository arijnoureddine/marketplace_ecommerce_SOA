// kafka-producer.js
// Producer Kafka du Service Commandes.
// Publie un événement "COMMANDE_CREEE" sur Kafka
// après chaque création de commande réussie.

const { Kafka } = require('kafkajs');

// Configuration du client Kafka — style exact du cours
const kafka = new Kafka({
  clientId: 'service-commandes',   // Identifiant du client
  brokers:  ['localhost:9092'],     // Adresse du broker Kafka
});

const producer = kafka.producer();

// Connexion au broker Kafka
const connecterProducer = async () => {
  await producer.connect();
  console.log('[KAFKA] Producer connecté au broker.');
};

// Publication d'un événement COMMANDE_CREEE
// Appelé après chaque création de commande dans index.js
const publierCommandeCreee = async (commande) => {
  const message = {
    produit_id:    commande.produit_id,
    quantite:      commande.quantite,
    commande_id:   commande.id,
    utilisateur_id: commande.utilisateur_id,
  };

  await producer.send({
    topic:    'COMMANDE_CREEE',
    messages: [
      {
        // La clé permet de partitionner les messages par produit
        key:   String(commande.produit_id),
        value: JSON.stringify(message),
      },
    ],
  });

  console.log('[KAFKA] ✅ Événement COMMANDE_CREEE publié :', message);
};

module.exports = { connecterProducer, publierCommandeCreee };