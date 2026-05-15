// kafka-consumer.js
const { Kafka } = require('kafkajs');
const db        = require('./db');

const kafka = new Kafka({
  clientId: 'service-catalogue',
  brokers:  ['localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'catalogue-group' });

const demarrerConsumer = async () => {
  await consumer.connect();
  console.log('[KAFKA] Consumer connecté au broker.');

  await consumer.subscribe({
    topic:         'COMMANDE_CREEE',
    fromBeginning: true,
  });

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const event = JSON.parse(message.value.toString());
        console.log('[KAFKA] Événement reçu :', event);

        const { produit_id, quantite } = event;

        // Vérifier le stock avant de décrémenter
        db.get(
          'SELECT stock FROM produits WHERE id = ?',
          [produit_id],
          (err, row) => {
            if (err) return console.error('[KAFKA] Erreur DB :', err.message);
            if (!row) return console.warn(`[KAFKA] ⚠️ Produit ${produit_id} introuvable.`);
            if (row.stock < quantite) return console.warn(`[KAFKA] ⚠️ Stock insuffisant.`);

            db.run(
              'UPDATE produits SET stock = stock - ? WHERE id = ?',
              [quantite, produit_id],
              (err) => {
                if (err) console.error('[KAFKA] Erreur mise à jour stock :', err.message);
                else console.log(`[KAFKA] ✅ Stock produit ${produit_id} décrémenté de ${quantite}.`);
              }
            );
          }
        );
      } catch (err) {
        console.error('[KAFKA] Erreur traitement message :', err.message);
      }
    },
  });
};

module.exports = { demarrerConsumer };