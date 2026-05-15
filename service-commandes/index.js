// index.js
// Point d'entrée du Service Commandes.
// Démarre le serveur gRPC sur le port 50052
// et connecte le producer Kafka.

const grpc        = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path        = require('path');
const db          = require('./db');
const { connecterProducer, publierCommandeCreee } = require('./kafka-producer');

// CHARGEMENT DU FICHIER PROTO — style exact du cours
const PROTO_PATH = path.join(__dirname, '..', 'proto', 'commandes.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs:    String,
  enums:    String,
  defaults: true,
  oneofs:   true,
});

const commandesProto = grpc.loadPackageDefinition(packageDefinition).commandes;

// MÉTHODES gRPC

// Lister toutes les commandes
const listerCommandes = (call, callback) => {
  db.all('SELECT * FROM commandes', [], (err, rows) => {
    if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
    callback(null, { commandes: rows });
  });
};

// Obtenir une commande par son ID
const obtenirCommande = (call, callback) => {
  db.get(
    'SELECT * FROM commandes WHERE id = ?',
    [call.request.id],
    (err, row) => {
      if (err)  return callback({ code: grpc.status.INTERNAL, message: err.message });
      if (!row) return callback({
        code:    grpc.status.NOT_FOUND,
        message: `Commande ${call.request.id} introuvable`,
      });
      callback(null, row);
    }
  );
};

// Créer une nouvelle commande + publier événement Kafka
const creerCommande = (call, callback) => {
  const { utilisateur_id, produit_id, quantite } = call.request;
  const date_creation = new Date().toISOString();

  // 1. Insérer la commande dans SQLite3
  db.run(
    `INSERT INTO commandes (utilisateur_id, produit_id, quantite, statut, date_creation)
     VALUES (?, ?, ?, 'EN_ATTENTE', ?)`,
    [utilisateur_id, produit_id, quantite, date_creation],
    function (err) {
      if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });

      // 2. Récupérer la commande créée
      db.get(
        'SELECT * FROM commandes WHERE id = ?',
        [this.lastID],
        async (err, commande) => {
          if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });

          // 3. Publier l'événement Kafka COMMANDE_CREEE
          try {
            await publierCommandeCreee(commande);
          } catch (kafkaErr) {
            console.error('[KAFKA] Erreur publication :', kafkaErr.message);
          }

          // 4. Retourner la commande créée au client gRPC
          callback(null, commande);
        }
      );
    }
  );
};

// DÉMARRAGE SERVEUR gRPC — style exact du cours
const demarrerServeur = () => {
  const server = new grpc.Server();

  server.addService(commandesProto.CommandesService.service, {
    ListerCommandes: listerCommandes,
    ObtenirCommande: obtenirCommande,
    CreerCommande:   creerCommande,
  });

  // Port 50052 — différent du Service Catalogue (50051)
  server.bindAsync(
    '0.0.0.0:50052',
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) return console.error('[gRPC] Erreur :', err.message);
      console.log(`[gRPC] Service Commandes démarré sur le port ${port}`);
    }
  );
};


// LANCEMENT — serveur gRPC + producer Kafka
demarrerServeur();
connecterProducer().catch(console.error);