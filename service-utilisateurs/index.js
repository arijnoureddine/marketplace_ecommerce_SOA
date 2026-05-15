// index.js
// Point d'entrée du Service Utilisateurs.
// Démarre le serveur gRPC sur le port 50053
// et initialise la base RxDB.

const grpc        = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path        = require('path');
const { v4: uuidv4 } = require('uuid');
const { initialiserDB, getCollection } = require('./db');

// CHARGEMENT DU FICHIER PROTO — style exact du cours
const PROTO_PATH = path.join(__dirname, '..', 'proto', 'utilisateurs.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs:    String,
  enums:    String,
  defaults: true,
  oneofs:   true,
});

const utilisateursProto = grpc.loadPackageDefinition(packageDefinition).utilisateurs;

// MÉTHODES gRPC

// Lister tous les utilisateurs
const listerUtilisateurs = async (call, callback) => {
  try {
    const collection = getCollection();
    const docs       = await collection.find().exec();
    const utilisateurs = docs.map(doc => ({
      id:    doc.id,
      nom:   doc.nom,
      email: doc.email,
    }));
    callback(null, { utilisateurs });
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
};

// Obtenir un utilisateur par son ID (UUID)
const obtenirUtilisateur = async (call, callback) => {
  try {
    const collection = getCollection();
    const doc        = await collection.findOne(call.request.id).exec();
    if (!doc) {
      return callback({
        code:    grpc.status.NOT_FOUND,
        message: `Utilisateur ${call.request.id} introuvable`,
      });
    }
    callback(null, { id: doc.id, nom: doc.nom, email: doc.email });
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
};

// Créer un nouvel utilisateur
const creerUtilisateur = async (call, callback) => {
  try {
    const collection = getCollection();
    const { nom, email } = call.request;

    // Génération d'un UUID unique — caractéristique de RxDB (NoSQL)
    const nouvelUtilisateur = {
      id:    uuidv4(),
      nom,
      email,
    };

    await collection.insert(nouvelUtilisateur);
    console.log('[gRPC] Utilisateur créé :', nouvelUtilisateur);
    callback(null, nouvelUtilisateur);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
};

// Supprimer un utilisateur par son ID
const supprimerUtilisateur = async (call, callback) => {
  try {
    const collection = getCollection();
    const doc        = await collection.findOne(call.request.id).exec();

    if (!doc) {
      return callback({
        code:    grpc.status.NOT_FOUND,
        message: `Utilisateur ${call.request.id} introuvable`,
      });
    }

    await doc.remove();
    console.log('[gRPC] Utilisateur supprimé :', call.request.id);
    callback(null, {
      succes:  true,
      message: `Utilisateur ${call.request.id} supprimé avec succès`,
    });
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
};

// DÉMARRAGE SERVEUR gRPC — style exact du cours
const demarrerServeur = () => {
  const server = new grpc.Server();

  server.addService(utilisateursProto.UtilisateursService.service, {
    ListerUtilisateurs:  listerUtilisateurs,
    ObtenirUtilisateur:  obtenirUtilisateur,
    CreerUtilisateur:    creerUtilisateur,
    SupprimerUtilisateur: supprimerUtilisateur,
  });

  // Port 50053 — différent des autres services
  server.bindAsync(
    '0.0.0.0:50053',
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) return console.error('[gRPC] Erreur :', err.message);
      console.log(`[gRPC] Service Utilisateurs démarré sur le port ${port}`);
    }
  );
};

// LANCEMENT — initialiser RxDB puis démarrer gRPC
initialiserDB()
  .then(() => demarrerServeur())
  .catch(console.error);
