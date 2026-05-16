// routes/utilisateurs.js
// Routes REST du Service Utilisateurs.

const express = require('express');
const router  = express.Router();
const { utilisateursClient } = require('../grpc-clients');

// GET /utilisateurs — Lister tous les utilisateurs
router.get('/', (req, res) => {
  utilisateursClient.ListerUtilisateurs({}, (err, response) => {
    if (err) return res.status(500).json({ erreur: err.message });
    res.json(response.utilisateurs);
  });
});

// GET /utilisateurs/:id — Obtenir un utilisateur par ID
router.get('/:id', (req, res) => {
  utilisateursClient.ObtenirUtilisateur(
    { id: req.params.id },
    (err, response) => {
      if (err) return res.status(404).json({ erreur: err.message });
      res.json(response);
    }
  );
});

// POST /utilisateurs — Créer un utilisateur
router.post('/', (req, res) => {
  const { nom, email } = req.body;
  utilisateursClient.CreerUtilisateur(
    { nom, email },
    (err, response) => {
      if (err) return res.status(500).json({ erreur: err.message });
      res.status(201).json(response);
    }
  );
});

// DELETE /utilisateurs/:id — Supprimer un utilisateur
router.delete('/:id', (req, res) => {
  utilisateursClient.SupprimerUtilisateur(
    { id: req.params.id },
    (err, response) => {
      if (err) return res.status(404).json({ erreur: err.message });
      res.json(response);
    }
  );
});

module.exports = router;