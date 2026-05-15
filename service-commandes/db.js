// db.js
// Initialisation de la base de données SQLite3 du Service Commandes.

const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

// Création/connexion à la base de données commandes
const db = new sqlite3.Database(path.join(__dirname, 'commandes.db'), (err) => {
  if (err) console.error('[DB] Erreur connexion :', err.message);
  else console.log('[DB] Base SQLite3 commandes.db initialisée.');
});

// Création de la table commandes si elle n'existe pas
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS commandes (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      utilisateur_id TEXT    NOT NULL,
      produit_id     INTEGER NOT NULL,
      quantite       INTEGER NOT NULL,
      statut         TEXT    NOT NULL DEFAULT 'EN_ATTENTE',
      date_creation  TEXT    NOT NULL
    )
  `);
});

module.exports = db;