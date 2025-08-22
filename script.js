

const searchBtn = document.getElementById("search-btn");

let recipeMap = new Map();
let pantry = [];

async function fetchRecipies(userInput) {


    pantry = userInput.split(",").map(i => i.trim().toLowerCase()).filter(i => i);

    // fetcing from API
    for(let ing of pantry) {

        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ing)}`);
        let data = await res.json();
        if(data.meals) {
            data.meals.forEach(meal => {

                if(!recipeMap.has(meal.idMeal)) {
                    recipeMap.set(meal.idMeal, meal);
                    displayCard(meal);
                }
            });
        }

    }
}

function displayCard(meal) {
    const container = document.getElementById("results-container");
    const card = document.createElement("div");
    card.className = "recipe-card";
    card.innerHTML = `
        <img src = "${meal.strMealThumb}" alt = "${meal.strMeal}">
        <h3>${meal.strMeal}</h3>
        <div class="recipe-details"></div>
    `;
    card.addEventListener("click", ()=> showDetails(meal.idMeal, card));
    container.appendChild(card);
}

async function showDetails(mealId, card) {

    const detailsDiv = card.querySelector(".recipe-details");

    if(!detailsDiv.innerHTML.trim()) {

        let res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
        let data = await res.json();
        let recipe = data.meals[0];
    
        let recipeIngredients = [];
    
        for(let i=1;i<=20;i++) {
            let ing = recipe[`strIngredient${i}`];
            if(ing && ing.trim() != "") {
                recipeIngredients.push(ing.toLowerCase());
            }
        }
    
        let have = recipeIngredients.filter(ing => pantry.includes(ing));
        let dontHave = recipeIngredients.filter(ing => !pantry.includes(ing));
    
        detailsDiv.innerHTML = `
            <p><strong> Ingredients You Have:</strong> ${have.join(", ")} </p>
            <p><strong> Ingredients You Don't Have: </strong> ${dontHave.join(", ")} </p>
            <p><strong> Instructions </strong> ${recipe.strInstructions} </p>
        `;
    }

    document.querySelectorAll(".recipe-card.expanded").forEach(c => {

        if(c!== card) {
            c.classList.remove("expanded");
        }
    });

    card.classList.toggle("expanded");

}



searchBtn.addEventListener("click", () => {

    let input  = document.getElementById("ingredient-input").value.trim();

    if(input == "") {
        alert("Please Enter Atleast One Ingredient in the Input!");
        return;
    }

    document.getElementById("results-container").innerHTML = "";
    recipeMap.clear();
    fetchRecipies(input);
    

})
