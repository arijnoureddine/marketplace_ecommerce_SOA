// routes/commandes.js
// Routes REST du Service Commandes.

const express = require('express');
const router  = express.Router();
const { commandesClient } = require('../grpc-clients');

// GET /commandes — Lister toutes les commandes
router.get('/', (req, res) => {
  commandesClient.ListerCommandes({}, (err, response) => {
    if (err) return res.status(500).json({ erreur: err.message });
    res.json(response.commandes);
  });
});

// GET /commandes/:id — Obtenir une commande par ID
router.get('/:id', (req, res) => {
  commandesClient.ObtenirCommande(
    { id: parseInt(req.params.id) },
    (err, response) => {
      if (err) return res.status(404).json({ erreur: err.message });
      res.json(response);
    }
  );
});

// POST /commandes — Créer une commande
// Déclenche automatiquement l'événement Kafka COMMANDE_CREEE
router.post('/', (req, res) => {
  const { utilisateur_id, produit_id, quantite } = req.body;
  commandesClient.CreerCommande(
    {
      utilisateur_id,
      produit_id: parseInt(produit_id),
      quantite:   parseInt(quantite),
    },
    (err, response) => {
      if (err) return res.status(500).json({ erreur: err.message });
      res.status(201).json(response);
    }
  );
});

module.exports = router;