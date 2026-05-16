// graphql/schema.js
// Schéma GraphQL et Resolvers de l'API Gateway.
// Les resolvers appellent les clients gRPC — style exact du cours.

const { catalogueClient, commandesClient, utilisateursClient } = require('../grpc-clients');

// SCHÉMA GraphQL (Type Definitions)
const typeDefs = `#graphql

  # Types de base
  type Produit {
    id:          Int
    nom:         String
    description: String
    prix:        Float
    stock:       Int
  }

  type Commande {
    id:             Int
    utilisateur_id: String
    produit_id:     Int
    quantite:       Int
    statut:         String
    date_creation:  String
  }

  type Utilisateur {
    id:    String
    nom:   String
    email: String
  }

  type ReponseStatut {
    succes:  Boolean
    message: String
  }

  # Queries — lecture de données
  type Query {
    # Catalogue
    produits:          [Produit]
    produit(id: Int!): Produit

    # Commandes
    commandes:             [Commande]
    commande(id: Int!):    Commande

    # Utilisateurs
    utilisateurs:              [Utilisateur]
    utilisateur(id: String!):  Utilisateur
  }

  # Mutations — écriture de données
  type Mutation {
    # Catalogue
    ajouterProduit(
      nom:         String!
      description: String
      prix:        Float!
      stock:       Int!
    ): Produit

    # Commandes — déclenche Kafka COMMANDE_CREEE
    creerCommande(
      utilisateur_id: String!
      produit_id:     Int!
      quantite:       Int!
    ): Commande

    # Utilisateurs
    creerUtilisateur(
      nom:   String!
      email: String!
    ): Utilisateur

    supprimerUtilisateur(id: String!): ReponseStatut
  }
`;

// RESOLVERS GraphQL
// Chaque resolver appelle le client gRPC correspondant
const resolvers = {
  Query: {
    // Catalogue
    produits: () => new Promise((resolve, reject) => {
      catalogueClient.ListerProduits({}, (err, res) => {
        if (err) reject(err);
        else resolve(res.produits);
      });
    }),

    produit: (_, { id }) => new Promise((resolve, reject) => {
      catalogueClient.ObtenirProduit({ id }, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),

    // Commandes
    commandes: () => new Promise((resolve, reject) => {
      commandesClient.ListerCommandes({}, (err, res) => {
        if (err) reject(err);
        else resolve(res.commandes);
      });
    }),

    commande: (_, { id }) => new Promise((resolve, reject) => {
      commandesClient.ObtenirCommande({ id }, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),

    // Utilisateurs
    utilisateurs: () => new Promise((resolve, reject) => {
      utilisateursClient.ListerUtilisateurs({}, (err, res) => {
        if (err) reject(err);
        else resolve(res.utilisateurs);
      });
    }),

    utilisateur: (_, { id }) => new Promise((resolve, reject) => {
      utilisateursClient.ObtenirUtilisateur({ id }, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),
  },

  Mutation: {
    // Catalogue
    ajouterProduit: (_, args) => new Promise((resolve, reject) => {
      catalogueClient.AjouterProduit(args, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),

    // Commandes — déclenche automatiquement Kafka COMMANDE_CREEE
    creerCommande: (_, args) => new Promise((resolve, reject) => {
      commandesClient.CreerCommande(args, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),

    // Utilisateurs
    creerUtilisateur: (_, args) => new Promise((resolve, reject) => {
      utilisateursClient.CreerUtilisateur(args, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),

    supprimerUtilisateur: (_, { id }) => new Promise((resolve, reject) => {
      utilisateursClient.SupprimerUtilisateur({ id }, (err, res) => {
        if (err) reject(err);
        else resolve(res);
      });
    }),
  },
};

module.exports = { typeDefs, resolvers };