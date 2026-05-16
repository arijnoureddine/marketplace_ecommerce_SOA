// index.js
// Point d'entrée de l'API Gateway.
// Configure Express (REST) + Apollo Server (GraphQL)
// et démarre le serveur sur le port 3000.

const express    = require('express');
const bodyParser = require('body-parser');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const { typeDefs, resolvers } = require('./graphql/schema');

// Routes REST
const catalogueRoutes    = require('./routes/catalogue');
const commandesRoutes    = require('./routes/commandes');
const utilisateursRoutes = require('./routes/utilisateurs');

const app  = express();
const PORT = 3000;

// MIDDLEWARE
app.use(bodyParser.json());

// ROUTES REST — point d'entrée classique HTTP/1.1 + JSON
app.use('/produits',     catalogueRoutes);
app.use('/commandes',    commandesRoutes);
app.use('/utilisateurs', utilisateursRoutes);

// Route de santé
app.get('/', (req, res) => {
  res.json({
    message: '🛒 Marketplace API Gateway',
    rest:    'http://localhost:3000/produits',
    graphql: 'http://localhost:3000/graphql',
  });
});

// APOLLO SERVER — GraphQL
const demarrerServeur = async () => {
  const apolloServer = new ApolloServer({ typeDefs, resolvers });

  // Démarrage d'Apollo Server avant de le monter sur Express
  await apolloServer.start();

  // Montage de GraphQL sur la route /graphql — style exact du cours
  app.use(
    '/graphql',
    expressMiddleware(apolloServer, {
      context: async ({ req }) => ({ req }),
    })
  );

  // Démarrage du serveur Express
  app.listen(PORT, () => {
    console.log(` API Gateway démarrée sur http://localhost:${PORT}`);
    console.log(` REST    → http://localhost:${PORT}/produits`);
    console.log(`REST    → http://localhost:${PORT}/commandes`);
    console.log(` REST    → http://localhost:${PORT}/utilisateurs`);
    console.log(` GraphQL → http://localhost:${PORT}/graphql`);
  });
};

demarrerServeur().catch(console.error);