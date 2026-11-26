import type { RestaurantData } from "../client/api";

/**
 * Escapes HTML special characters to safely display user-provided data.
 * 
 * @param value - The text to escape.
 * @returns The escaped text.
 */
function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

/**
 * Renders the restaurant collection page.
 * 
 * @param restaurants - The restaurants to display.
 * @returns HTML markup for the restaurant collection page.
 */
export function renderRestaurants(restaurants: RestaurantData[]): string {
    const restaurantCards = restaurants.length === 0
        ? `<p class="muted">No restaurants yet. Add one to get started!</p>`
        : `
            <div class="item-list">
                ${restaurants.map((restaurant) => `
                    <div class="item-card">
                        <h3>${escapeHtml(restaurant.name)}</h3>
                        <p class="muted">
                            ${escapeHtml(restaurant.cuisines.join(", "))}
                        </p>
                        <p>Price level: ${restaurant.priceLevel}/4</p>
                        <p>Rating: ${restaurant.rating}/5</p>
                        <p>
                            Dietary options:
                            ${escapeHtml(restaurant.dietaryOptions.join(", ") || "None")}
                        </p>
                        <button
                            class="primary"
                            data-action="remove-restaurant"
                            data-id="${escapeHtml(restaurant.id)}"
                        >
                            Remove
                        </button>
                    </div>
                `).join("")}
            </div>
        `;
    
    return `
        <section class="panel">
            <h2>Restaurant Collection</h2>
            <p class="muted">
                Browse and manage the restaurants available for your group.
            </p>

            ${restaurantCards}
        </section>

        <section class="panel">
            <h2>Add a Restaurant</h2>

            <form data-form="add-restaurant">
                <div>
                    <label for="restaurant-name">Restaurant name</label><br />
                    <input
                        id="restaurant-name"
                        name="name"
                        type="text"
                        placeholder="e.g. Sushi House"
                        required
                    />
                </div>

                <br />

                <div>
                    <label for="restaurant-cuisines">Cuisines</label><br />
                    <input
                        id="restaurant-cuisines"
                        name="cuisines"
                        type="text"
                        placeholder="Japanese, Korean, Chinese"
                        required
                    />
                </div>

                <br />

                <div>
                    <label for="restaurant-price">Price level (1-4)</label><br />
                    <input
                        id="restaurant-price"
                        name="priceLevel"
                        type="number"
                        min="1"
                        max="4"
                        step="1"
                        required
                    />
                </div>

                <br />

                <div>
                    <label for="restaurant-rating">Rating (0-5)</label><br />
                    <input
                        id="restaurant-rating"
                        name="rating"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        required
                    />
                </div>

                <br />

                <div>
                    <label for="restaurant-dietary">Dietary options</label><br />
                    <input
                        id="restaurant-dietary"
                        name="dietaryOptions"
                        type="text"
                        placeholder="Vegetarian, Vegan, Gluten-free"
                    />
                </div>

                <br />

                <button class="primary" type="submit">
                    Add Restaurant
                </button>
            </form>
        </section>
    `;
}