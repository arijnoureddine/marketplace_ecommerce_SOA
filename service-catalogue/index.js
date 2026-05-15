// index.js
const grpc        = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path        = require('path');
const db          = require('./db');
const { demarrerConsumer } = require('./kafka-consumer');

// Chargement du proto
const PROTO_PATH = path.join(__dirname, '..', 'proto', 'catalogue.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs:    String,
  enums:    String,
  defaults: true,
  oneofs:   true,
});

const catalogueProto = grpc.loadPackageDefinition(packageDefinition).catalogue;

// MÉTHODES gRPC

const listerProduits = (call, callback) => {
  db.all('SELECT * FROM produits', [], (err, rows) => {
    if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
    callback(null, { produits: rows });
  });
};

const obtenirProduit = (call, callback) => {
  db.get('SELECT * FROM produits WHERE id = ?', [call.request.id], (err, row) => {
    if (err)  return callback({ code: grpc.status.INTERNAL, message: err.message });
    if (!row) return callback({ code: grpc.status.NOT_FOUND, message: `Produit ${call.request.id} introuvable` });
    callback(null, row);
  });
};

const ajouterProduit = (call, callback) => {
  const { nom, description, prix, stock } = call.request;
  db.run(
    'INSERT INTO produits (nom, description, prix, stock) VALUES (?, ?, ?, ?)',
    [nom, description, prix, stock],
    function (err) {
      if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
      db.get('SELECT * FROM produits WHERE id = ?', [this.lastID], (err, row) => {
        if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
        callback(null, row);
      });
    }
  );
};

const mettreAJourStock = (call, callback) => {
  const { produit_id, quantite } = call.request;
  db.run(
    'UPDATE produits SET stock = stock - ? WHERE id = ?',
    [quantite, produit_id],
    (err) => {
      if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
      db.get('SELECT * FROM produits WHERE id = ?', [produit_id], (err, row) => {
        if (err) return callback({ code: grpc.status.INTERNAL, message: err.message });
        callback(null, row);
      });
    }
  );
};

// DÉMARRAGE SERVEUR gRPC
const demarrerServeur = () => {
  const server = new grpc.Server();

  server.addService(catalogueProto.CatalogueService.service, {
    ListerProduits:   listerProduits,
    ObtenirProduit:   obtenirProduit,
    AjouterProduit:   ajouterProduit,
    MettreAJourStock: mettreAJourStock,
  });

  server.bindAsync(
    '0.0.0.0:50051',
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
      if (err) return console.error('[gRPC] Erreur :', err.message);
      console.log(`[gRPC] Service Catalogue démarré sur le port ${port}`);
    }
  );
};


// LANCEMENT
demarrerServeur();
demarrerConsumer().catch(console.error);