// Run when DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // Show form + recipes when start button is clicked
  document.getElementById("startBtn").addEventListener("click", () => {
    document.getElementById("home").style.display = "none";
    document.getElementById("mainContent").style.display = "block";
    loadRecipes(); // Load recipes when main content shows
  });

  // Handle recipe form submission (Create or Update)
  document.getElementById("recipeForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const category = document.getElementById("category").value;
    const ingredients = document.getElementById("ingredients").value.split(",");
    const instructions = document.getElementById("instructions").value;
    const cookingTime = document.getElementById("cookingTime").value;
    const imageUrl = document.getElementById("imageUrl").value;

    const recipeData = {
      title,
      category,
      ingredients,
      instructions,
      cookingTime,
      imageUrl,
    };

    const form = document.getElementById("recipeForm");
    const editId = form.getAttribute("data-edit-id");

    try {
      let res;
      if (editId) {
        // Update existing recipe
        res = await fetch(`/api/recipes/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recipeData),
        });
        form.removeAttribute("data-edit-id"); // Clear editing state
        alert("✏️ Recipe updated successfully!");
      } else {
        // Add new recipe
        res = await fetch("/api/recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recipeData),
        });
        alert("✅ Recipe added successfully!");
      }

      const data = await res.json();
      console.log(data);

      form.reset(); // Clear form
      loadRecipes(); // Refresh list
    } catch (err) {
      alert("❌ Error saving recipe");
      console.error(err);
    }
  });
});

// Function to load and display all recipes
async function loadRecipes() {
  try {
    const res = await fetch("/api/recipes");
    const recipes = await res.json();

    const container = document.getElementById("recipesContainer");
    container.innerHTML = "";

    if (recipes.length === 0) {
      container.innerHTML = "<p>No recipes found.</p>";
    } else {
      recipes.forEach((recipe) => {
        const card = document.createElement("div");
        card.className = "recipe-card";
        card.innerHTML = `
          <h3>${recipe.title}</h3>
          <p><strong>Category:</strong> ${recipe.category}</p>
          <p><strong>Ingredients:</strong> ${recipe.ingredients.join(", ")}</p>
          <p><strong>Instructions:</strong> ${recipe.instructions}</p>
          <p><strong>Cooking Time:</strong> ${recipe.cookingTime}</p>
          ${recipe.imageUrl ? `<img src="${recipe.imageUrl}" width="200"/>` : ""}
          <button class="editBtn" data-id="${recipe._id}">✏️ Edit</button>
          <button class="deleteBtn" data-id="${recipe._id}">🗑️ Delete</button>
        `;
        container.appendChild(card);
      });

      // Attach delete event listeners
      document.querySelectorAll(".deleteBtn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          if (confirm("Are you sure you want to delete this recipe?")) {
            await deleteRecipe(id);
          }
        });
      });

      // Attach edit event listeners
      document.querySelectorAll(".editBtn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const res = await fetch(`/api/recipes/${id}`);
          const recipe = await res.json();

          // Fill form with recipe data
          document.getElementById("title").value = recipe.title;
          document.getElementById("category").value = recipe.category;
          document.getElementById("ingredients").value = recipe.ingredients.join(", ");
          document.getElementById("instructions").value = recipe.instructions;
          document.getElementById("cookingTime").value = recipe.cookingTime;
          document.getElementById("imageUrl").value = recipe.imageUrl || "";

          // Set form to edit mode
          document.getElementById("recipeForm").setAttribute("data-edit-id", recipe._id);
        });
      });
    }
  } catch (err) {
    console.error("Error loading recipes", err);
  }
}

// Function to delete a recipe by ID
async function deleteRecipe(id) {
  try {
    const res = await fetch(`/api/recipes/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      alert("🗑️ Recipe deleted successfully!");
      loadRecipes(); // Refresh the list
    } else {
      const error = await res.json();
      throw new Error(error.message || "Failed to delete recipe");
    }
  } catch (err) {
    alert("❌ Error deleting recipe");
    console.error(err);
  }
}
