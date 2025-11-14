require("dotenv").config(); // load env variables

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ Connected to MongoDB Atlas"))
.catch((err) => {
  console.error("❌ MongoDB connection error:", err);
  process.exit(1);
});

// Schema and Model
const personSchema = new mongoose.Schema({
  name: String,
  age: Number,
});

const Person = mongoose.model("Person", personSchema);

// Routes
app.get("/api/persons", async (req, res) => {
  try {
    const people = await Person.find();
    res.json(people);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/persons", async (req, res) => {
  const { name, age } = req.body;
  if (!name || !age) return res.status(400).json({ message: "Name and age required" });

  try {
    const newPerson = new Person({ name, age });
    const savedPerson = await newPerson.save();
    res.status(201).json(savedPerson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put("/api/persons/:id", async (req, res) => {
  const { id } = req.params;
  const { name, age } = req.body;

  try {
    const updatedPerson = await Person.findByIdAndUpdate(id, { name, age }, { new: true });
    if (!updatedPerson) return res.status(404).json({ message: "Person not found" });
    res.json(updatedPerson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete("/api/persons/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deletedPerson = await Person.findByIdAndDelete(id);
    if (!deletedPerson) return res.status(404).json({ message: "Person not found" });
    res.json({ message: "Person deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
