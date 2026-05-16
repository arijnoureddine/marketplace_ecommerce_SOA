// routes/catalogue.js
// Routes REST du Service Catalogue.
// Chaque route appelle le client gRPC correspondant.

const express = require('express');
const router  = express.Router();
const { catalogueClient } = require('../grpc-clients');

// GET /produits — Lister tous les produits
router.get('/', (req, res) => {
  catalogueClient.ListerProduits({}, (err, response) => {
    if (err) return res.status(500).json({ erreur: err.message });
    res.json(response.produits);
  });
});

// GET /produits/:id — Obtenir un produit par ID
router.get('/:id', (req, res) => {
  catalogueClient.ObtenirProduit(
    { id: parseInt(req.params.id) },
    (err, response) => {
      if (err) return res.status(404).json({ erreur: err.message });
      res.json(response);
    }
  );
});

// POST /produits — Ajouter un produit
router.post('/', (req, res) => {
  const { nom, description, prix, stock } = req.body;
  catalogueClient.AjouterProduit(
    { nom, description, prix: parseFloat(prix), stock: parseInt(stock) },
    (err, response) => {
      if (err) return res.status(500).json({ erreur: err.message });
      res.status(201).json(response);
    }
  );
});

module.exports = router;