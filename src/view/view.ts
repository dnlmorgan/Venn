import type { RestaurantData, GroupData, MatchData } from "../client/api";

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


/**
 * Renders the matching page with a selector for existing dining groups.
 *
 * @param groups - The dining groups available for matching.
 * @returns HTML markup for the matching page.
 */
export function renderMatching(groups: GroupData[]): string {
    const groupOptions = groups.map((group) => `
        <option value="${escapeHtml(group.id)}">
            ${escapeHtml(group.name)}
        </option>
    `).join("");

    return `
        <section class="panel">
            <h2>Find a Match</h2>
            <p class="muted">
                Select a dining group to find restaurants that suit everyone's preferences.
            </p>

            ${
                groups.length === 0
                    ? `<p class="muted">No dining groups available. Create a group first!</p>`
                    : `
                        <form data-form="find-matches">
                            <label for="matching-group">Select Dining Group</label>
                            <select id="matching-group" name="groupId" required>
                                ${groupOptions}
                            </select>

                            <br /><br />

                            <button class="primary" type="submit">
                                Find Matches
                            </button>
                        </form>
                    `
            }
        </section>
    `;
}

/**
 * Renders ranked restaurant matches for a dining group.
 *
 * @param matches - The matching restaurants and their compatibility scores.
 * @returns HTML markup for the matching results.
 */
export function renderMatches(matches: MatchData[]): string {
    const matchCards = matches.length === 0
        ? `<p class="muted">No compatible restaurants found for this group.</p>`
        : `
            <div class="item-list">
                ${matches.map((match) => `
                    <div class="item-card">
                        <h3>${escapeHtml(match.restaurant.name)}</h3>
                        <p class="muted">
                            ${escapeHtml(match.restaurant.cuisines.join(", "))}
                        </p>
                        <p>Compatibility: ${(match.score * 100).toFixed(1)}%</p>
                        <p>Price level: ${match.restaurant.priceLevel}/4</p>
                        <p>Rating: ${match.restaurant.rating}/5</p>
                        <p>
                            Dietary options:
                            ${escapeHtml(match.restaurant.dietaryOptions.join(", ") || "None")}
                        </p>
                    </div>
                `).join("")}
            </div>
        `;

    return `
        <section class="panel">
            <h2>Matching Results</h2>
            ${matchCards}
            <button data-action="back-to-matching">
                ← Back to Matching
            </button>
        </section>
    `;
}