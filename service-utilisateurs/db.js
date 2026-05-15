// db.js
// Initialisation de la base de données RxDB (NoSQL)
// RxDB est une base de données réactive qui génère des UUIDs
// automatiquement pour chaque document — d'où le type "string" dans le proto.

const { createRxDatabase, addRxPlugin } = require('rxdb');
const { getRxStorageMemory }            = require('rxdb/plugins/storage-memory');
const { RxDBDevModePlugin }             = require('rxdb/plugins/dev-mode');

// Activation du plugin de développement (logs utiles)
addRxPlugin(RxDBDevModePlugin);

// Schéma de la collection "utilisateurs"
// Définit la structure des documents NoSQL
const utilisateurSchema = {
  version: 0,
  primaryKey: 'id',         // L'ID est une string UUID (généré manuellement)
  type: 'object',
  properties: {
    id: {
      type:      'string',
      maxLength: 100,
    },
    nom: {
      type: 'string',
    },
    email: {
      type: 'string',
    },
  },
  required: ['id', 'nom', 'email'],
};

let db         = null;  // Instance de la base RxDB
let collection = null;  // Collection "utilisateurs"

// Initialisation de la base RxDB
const initialiserDB = async () => {
  // Création de la base de données en mémoire
  db = await createRxDatabase({
    name:    'utilisateursdb',
    storage: getRxStorageMemory(),  // Stockage en mémoire (NoSQL)
  });

  // Création de la collection utilisateurs
  await db.addCollections({
    utilisateurs: {
      schema: utilisateurSchema,
    },
  });

  collection = db.utilisateurs;
  console.log('[DB] Base RxDB utilisateursdb initialisée (NoSQL).');

  // Insertion de données de test
  await collection.bulkInsert([
    { id: 'uuid-001', nom: 'Alice Martin',  email: 'alice@email.com'  },
    { id: 'uuid-002', nom: 'Bob Dupont',    email: 'bob@email.com'    },
    { id: 'uuid-003', nom: 'Carol Bernard', email: 'carol@email.com'  },
  ]);
  console.log('[DB] Utilisateurs de test insérés.');

  return collection;
};

// Getter pour accéder à la collection depuis index.js
const getCollection = () => collection;

module.exports = { initialiserDB, getCollection };