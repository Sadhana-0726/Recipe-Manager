const mongoose = require("mongoose");

// Define the structure of a recipe
const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  ingredients: {
    type: [String], // Array of ingredients
    required: true
  },
  instructions: {
    type: String,
    required: true
  },
  category: {
    type: String
  },
  cookingTime: {
    type: String
  },
  imageUrl: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Export the model
module.exports = mongoose.model("Recipe", recipeSchema);
