// db.js
const sqlite3 = require('sqlite3').verbose();
const path    = require('path');

// Création/connexion à la base de données
const db = new sqlite3.Database(path.join(__dirname, 'catalogue.db'), (err) => {
  if (err) console.error('[DB] Erreur connexion :', err.message);
  else console.log('[DB] Base SQLite3 catalogue.db initialisée.');
});

// Création de la table et insertion des données de test
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS produits (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      nom         TEXT    NOT NULL,
      description TEXT,
      prix        REAL    NOT NULL,
      stock       INTEGER NOT NULL DEFAULT 0
    )
  `);

  db.get('SELECT COUNT(*) as total FROM produits', (err, row) => {
    if (!err && row.total === 0) {
      const stmt = db.prepare(
        'INSERT INTO produits (nom, description, prix, stock) VALUES (?, ?, ?, ?)'
      );
      stmt.run('Laptop Pro',   'Ordinateur portable haute performance', 1299.99, 50);
      stmt.run('Souris USB',   'Souris ergonomique sans fil',             29.99, 200);
      stmt.run('Clavier Meca', 'Clavier mécanique rétroéclairé',          89.99, 100);
      stmt.finalize();
      console.log('[DB] Produits de test insérés.');
    }
  });
});

module.exports = db;