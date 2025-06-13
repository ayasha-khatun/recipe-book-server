const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.hdyrpo2.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// MongoDB client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    const db = client.db('recipeDB');
    const recipesCollection = db.collection('recipes');
    const usersCollection = db.collection('users');

    // ✅ Top 6 Recipes by Likes
    app.get('/recipes-top', async (req, res) => {
      try {
        const result = await recipesCollection.find()
          .sort({ likes: -1 })
          .limit(6)
          .toArray();
        res.send(result);
      } catch (err) {
        res.status(500).send({ error: "Failed to fetch top recipes" });
      }
    });

    // ✅ Get all recipes (optionally filter by cuisine)
    app.get('/recipes', async (req, res) => {
      const cuisine = req.query.cuisine;
      const query = cuisine ? { cuisineType: cuisine } : {};
      const result = await recipesCollection.find(query).toArray();
      res.send(result);
    });

    // ✅ Get single recipe by ID
    app.get('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipesCollection.findOne(query);
      res.send(result);
    });

    // ✅ Get user's own recipes
    app.get('/my-recipes', async (req, res) => {
      const email = req.query.email;
      if (!email) {
        return res.status(400).send({ error: 'Email is required' });
      }
      const query = { email };
      const result = await recipesCollection.find(query).toArray();
      res.send(result);
    });

    // ✅ Like a recipe (increment likes)
    app.patch('/recipes/:id/like', async (req, res) => {
      const id = req.params.id;
      const result = await recipesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { likes: 1 } }
      );
      res.send(result);
    });

    // ✅ Create new recipe
    app.post('/recipes', async (req, res) => {
      const newRecipe = req.body;
      newRecipe.likes = 0;
      const result = await recipesCollection.insertOne(newRecipe);
      res.send(result);
    });

    // ✅ Delete a recipe
    app.delete('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await recipesCollection.deleteOne(query);
      res.send(result);
    });

    // ✅ Update a recipe
    app.patch('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const updateData = req.body;
      const result = await recipesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
      res.send(result);
    });

    // ✅ Get all users
    app.get('/users', async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    // ✅ Save user (e.g., from Google login)
    app.post('/users', async (req, res) => {
      const userProfile = req.body;

      if (!userProfile?.email) {
        return res.status(400).send({ error: 'Email is required' });
      }

      const exists = await usersCollection.findOne({ email: userProfile.email });

      if (exists) {
        return res.send({ message: 'User already exists' });
      }

      const result = await usersCollection.insertOne(userProfile);
      res.send(result);
    });


    // ✅ Update user profile (e.g., name)
    app.patch('/users', async (req, res) => {
      const { email, name } = req.body;
      const filter = { email };
      const updateDoc = {
        $set: {
          ...(name && { name }),
        },
      };
      const result = await usersCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

     // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}



run().catch(console.dir);

// Default route
app.get('/', (req, res) => {
  res.send('Recipe Book API is running ✅');
});

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
