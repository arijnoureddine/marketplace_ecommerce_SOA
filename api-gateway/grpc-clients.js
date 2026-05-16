// grpc-clients.js
// Initialisation des 3 clients gRPC de l'API Gateway.
// L'API Gateway communique avec les microservices UNIQUEMENT via gRPC.

const grpc        = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path        = require('path');

const PROTO_DIR = path.join(__dirname, '..', 'proto');

// Options communes pour le chargement des fichiers proto
const options = {
  keepCase: true,
  longs:    String,
  enums:    String,
  defaults: true,
  oneofs:   true,
};

// CLIENT gRPC — Service Catalogue (port 50051)
const catalogueDef = protoLoader.loadSync(
  path.join(PROTO_DIR, 'catalogue.proto'), options
);
const catalogueProto = grpc.loadPackageDefinition(catalogueDef).catalogue;
const catalogueClient = new catalogueProto.CatalogueService(
  'localhost:50051',
  grpc.credentials.createInsecure()   // style exact du cours
);

// CLIENT gRPC — Service Commandes (port 50052)
const commandesDef = protoLoader.loadSync(
  path.join(PROTO_DIR, 'commandes.proto'), options
);
const commandesProto = grpc.loadPackageDefinition(commandesDef).commandes;
const commandesClient = new commandesProto.CommandesService(
  'localhost:50052',
  grpc.credentials.createInsecure()
);

// CLIENT gRPC — Service Utilisateurs (port 50053)
const utilisateursDef = protoLoader.loadSync(
  path.join(PROTO_DIR, 'utilisateurs.proto'), options
);
const utilisateursProto = grpc.loadPackageDefinition(utilisateursDef).utilisateurs;
const utilisateursClient = new utilisateursProto.UtilisateursService(
  'localhost:50053',
  grpc.credentials.createInsecure()
);

module.exports = { catalogueClient, commandesClient, utilisateursClient };