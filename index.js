const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.hdyrpo2.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();


    const recipesCollection = client.db('recipeDB').collection('recipes')
    const usersCollection = client.db('recipeDB').collection('users');

     // In your server.js
app.get('/recipes-top', async (req, res) => {
  try {
    const result = await recipesCollection.find()
      .sort({ likes: -1 })
      .limit(6)
      .toArray();
    res.send(result);
  } catch (err) {
    console.error("Error fetching top recipes:", err);
    res.status(500).send({ error: "Failed to fetch top recipes" });
  }
});


     app.get('/recipes', async (req, res) => {
      const cuisine = req.query.cuisine;
      const query = cuisine ? { cuisineType: cuisine } : {};
      const result = await recipesCollection.find().toArray();
      // console.log(result);

      res.send(result);
    })
     app.get('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const query = {_id: new ObjectId(id) } 
      const result = await recipesCollection.findOne(query);
      res.send(result);
    });

   



   app.get('/my-recipes', async (req, res) => {
      const email = req.query.email;
      if ( !email ) {
        return res.status(400).send({ error: 'Email is required' });
      }
      const query = { email: email };
      const result = await recipesCollection.find(query).toArray();
      res.send(result);
    });



    app.patch('/recipes/:id/like', async (req, res) => {
      const id = req.params.id;
      const result = await recipesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $inc: { likes: 1 } }
      );
      res.send(result);
    });







     // POST Recipe
    app.post('/recipes', async (req, res) => {
      const newRecipe = req.body;
      newRecipe.likes = 0;
      const result = await recipesCollection.insertOne(newRecipe);
      res.send(result);

    })


     app.delete('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      query = { _id: new ObjectId(id) }
      const result = await recipesCollection.deleteOne(query);
      res.send(result);
    });


     // 🔹 Update a recipe (PATCH)
    app.patch('/recipes/:id', async (req, res) => {
      const id = req.params.id;
      const updateData = req.body;

      const result = await recipesCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
      res.send(result);
    });


    //user related api


    app.get('/users', async (req, res) =>{

      const result = await usersCollection.find().toArray();
      res.send(result);
    })

    app.post('/users', async(req, res) =>{
      const userProfile = req.body;
      const result = await usersCollection.insertOne(userProfile);
      res.send(result)
    })

    app.patch('/users', async(req, res) =>{
      const {email, name} = req.body;
      const filter = {email: email}
      const updatedDocs = {
        $set: {
          ...(name && {name}),
        }
      }
      const result = await usersCollection.updateOne(filter, updatedDocs);
      res.send(result);
    })

     




    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) =>{
    res.send('Recipe is ready')
});

app.listen(port, () => {
    console.log(`Recipe book is running on port ${port}`)
})