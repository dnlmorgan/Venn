import type { RestaurantData, GroupData } from "../client/api";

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

/**
 * Renders the dining groups page, including existing groups
 * and a form to create a new group.
 * 
 * @param groups - The dining groups to display.
 * @returns HTML for the dining groups page.
 */
/**
 * Renders the dining groups page, including existing groups
 * and a form to create a new group.
 *
 * @param groups - The dining groups to display.
 * @returns HTML for the dining groups page.
 */
export function renderGroups(groups: GroupData[]): string {
    const groupList = groups.length === 0
        ? `<p class="muted">No dining groups yet. Create one below!</p>`
        : `
            <div class="item-list">
                ${groups.map((group) => `
                    <div class="item-card">
                        <h3>${escapeHtml(group.name)}</h3>
                        <p class="muted">${group.diners.length} diner(s)</p>

                        <button
                            class="primary"
                            data-action="view-group"
                            data-id="${escapeHtml(group.id)}"
                        >
                            View Details
                        </button>
                    </div>
                `).join("")}
            </div>
        `;

    return `
        <section class="panel">
            <h2>Your Dining Groups</h2>
            ${groupList}
        </section>

        <section class="panel">
            <h2>Create a Dining Group</h2>

            <form data-form="create-group">
                <label for="group-name">Group Name</label>
                <input
                    id="group-name"
                    name="groupName"
                    type="text"
                    placeholder="e.g. Friday Dinner"
                    required
                />

                <div id="diner-fields">
                    <div class="diner-form item-card">
                        <h3>Diner 1</h3>

                        <label>Name</label>
                        <input name="dinerName" type="text" required />

                        <label>Preferred Cuisines</label>
                        <input
                            name="preferredCuisines"
                            type="text"
                            placeholder="Japanese, Korean, Chinese"
                        />

                        <label>Maximum Price Level (1-4)</label>
                        <input
                            name="maxPriceLevel"
                            type="number"
                            min="1"
                            max="4"
                            value="3"
                            required
                        />

                        <label>Dietary Restrictions</label>
                        <input
                            name="dietaryRestrictions"
                            type="text"
                            placeholder="Vegetarian, Gluten-Free"
                        />
                    </div>
                </div>

                <button type="button" data-action="add-diner">
                    + Add Another Diner
                </button>

                <br /><br />

                <button class="primary" type="submit">
                    Create Group
                </button>
            </form>
        </section>
    `;
}

/**
 * Renders the details of a dining group and its members.
 *
 * @param group - The dining group to display.
 * @returns HTML markup for the group details page.
 */
export function renderGroupDetails(group: GroupData): string {
    const dinerCards = group.diners.map((diner) => `
        <div class="item-card">
            <h3>${escapeHtml(diner.name)}</h3>

            <form
                data-form="update-diner-preferences"
                data-group-id="${escapeHtml(group.id)}"
                data-diner-id="${escapeHtml(diner.id)}"
            >
                <label>Preferred Cuisines</label>
                <input
                    name="preferredCuisines"
                    type="text"
                    value="${escapeHtml(diner.preferredCuisines.join(", "))}"
                />

                <label>Maximum Price Level (1-4)</label>
                <input
                    name="maxPriceLevel"
                    type="number"
                    min="1"
                    max="4"
                    value="${diner.maxPriceLevel}"
                    required
                />

                <label>Dietary Restrictions</label>
                <input
                    name="dietaryRestrictions"
                    type="text"
                    value="${escapeHtml(diner.dietaryRestrictions.join(", "))}"
                />

                <button class="primary" type="submit">
                    Save Preferences
                </button>
            </form>
        </div>
    `).join("");

    return `
        <section class="panel">
            <button data-action="back-to-groups">
                ← Back to Groups
            </button>

            <h2>${escapeHtml(group.name)}</h2>
            <p class="muted">Group ID: ${escapeHtml(group.id)}</p>

            <h3>Group Members (${group.diners.length})</h3>

            <div class="item-list">
                ${dinerCards}
            </div>
        </section>
    `;
}