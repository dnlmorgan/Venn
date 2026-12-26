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

function pageIntro(kicker: string, title: string, description: string, badge: string): string {
    return `
        <section class="page-intro">
            <div class="intro-copy">
                <p class="eyebrow">${escapeHtml(kicker)}</p>
                <h2>${escapeHtml(title)}</h2>
                <p>${escapeHtml(description)}</p>
            </div>
            <div class="intro-stamp" aria-hidden="true"><span>GOOD<br />TASTE</span><b>✳</b></div>
            <span class="intro-badge">${escapeHtml(badge)}</span>
        </section>
    `;
}

/**
 * Renders the restaurant collection page.
 * 
 * @param restaurants - The restaurants to display.
 * @returns HTML markup for the restaurant collection page.
 */
export function renderRestaurants(restaurants: RestaurantData[]): string {
    const restaurantCards = restaurants.length === 0
        ? `<div class="restaurant-empty"><span class="empty-icon" aria-hidden="true">✦</span><h3>Your shortlist starts here</h3><p class="muted">Add a restaurant and give your group a delicious place to start.</p></div>`
        : `
            <div class="item-list restaurant-list" data-restaurant-list>
                ${restaurants.map((restaurant) => `
                    <article class="item-card restaurant-card" data-restaurant-card data-search="${escapeHtml(`${restaurant.name} ${restaurant.cuisines.join(" ")} ${restaurant.dietaryOptions.join(" ")}`.toLowerCase())}">
                        <div class="restaurant-card-top">
                            <div class="restaurant-mark" aria-hidden="true">${escapeHtml(restaurant.name.trim().charAt(0).toUpperCase())}</div>
                            <button class="remove-restaurant" type="button" aria-label="Remove ${escapeHtml(restaurant.name)}" data-action="remove-restaurant" data-id="${escapeHtml(restaurant.id)}">Remove</button>
                        </div>
                        <h3>${escapeHtml(restaurant.name)}</h3>
                        <p class="muted restaurant-cuisines">
                            ${escapeHtml(restaurant.cuisines.join(", "))}
                        </p>
                        <div class="restaurant-facts"><span>★ ${restaurant.rating}/5</span><span>${"$".repeat(restaurant.priceLevel)}<span class="muted">${"$".repeat(4 - restaurant.priceLevel)}</span></span></div>
                        ${restaurant.dietaryOptions.length > 0 ? `<p class="dietary-tags">${restaurant.dietaryOptions.map((option) => `<span>${escapeHtml(option)}</span>`).join("")}</p>` : ""}
                    </article>
                `).join("")}
                <p class="muted restaurant-no-results" data-no-results hidden>No restaurants match that search.</p>
            </div>
        `;
    
    return `
        ${pageIntro("THE GROUP SHORTLIST", "A good night starts with a good pick.", "Keep everyone’s favorite flavors in one place, then let Venn help you meet in the middle.", `${restaurants.length} spots`)}
        <section class="panel">
            <div class="section-heading">
                <div><p class="eyebrow">THE SHORTLIST</p><h2>Restaurant Collection</h2><p class="muted">Good options, all in one place.</p></div>
                <span class="collection-count">${restaurants.length} ${restaurants.length === 1 ? "place" : "places"}</span>
            </div>
            ${restaurants.length > 0 ? `<label class="restaurant-search"><span aria-hidden="true">⌕</span><input type="search" data-restaurant-search placeholder="Search restaurants or cuisines" aria-label="Search restaurants or cuisines" /></label>` : ""}

            ${restaurantCards}
        </section>

        <section class="panel">
            <p class="eyebrow">ADD TO THE LIST</p><h2>Add a Restaurant</h2>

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
        ${pageIntro("YOUR PEOPLE", "Make room at the table.", "Add everyone’s tastes once. Venn will find the overlap when it’s time to choose.", `${groups.length} ${groups.length === 1 ? "group" : "groups"}`)}
        <section class="panel">
            <h2>Your Dining Groups</h2>
            ${groupList}
        </section>

        <section class="panel">
            <h2>Create a Dining Group</h2>

            <form data-form="create-group">
                <div class="group-name-field">
                    <label for="group-name">Group Name</label>
                    <input
                        id="group-name"
                        name="groupName"
                        type="text"
                        placeholder="e.g. Friday Dinner"
                        required
                    />
                </div>

                <div id="diner-fields">
                    <div class="diner-form item-card">
                        <div class="diner-header">
                            <h3>Diner 1</h3>
                            <button
                                type="button"
                                class="remove-diner"
                                data-action="remove-diner"
                                disabled
                            >
                                Remove
                            </button>
                        </div>

                        <div class="diner-field">
                            <label>Name</label>
                            <input name="dinerName" type="text" required />
                        </div>

                        <div class="diner-field">
                            <label>Preferred Cuisines</label>
                            <input
                                name="preferredCuisines"
                                type="text"
                                placeholder="Japanese, Korean, Chinese"
                            />
                        </div>

                        <div class="diner-field">
                            <label>Maximum Price Level (1-4)</label>
                            <input
                                name="maxPriceLevel"
                                type="number"
                                min="1"
                                max="4"
                                value="3"
                                required
                            />
                        </div>

                        <div class="diner-field">
                            <label>Dietary Restrictions</label>
                            <input
                                name="dietaryRestrictions"
                                type="text"
                                placeholder="Vegetarian, Gluten-Free"
                            />
                        </div>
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
                <div class="preference-field">
                    <label>Preferred Cuisines</label>
                    <input
                        name="preferredCuisines"
                        type="text"
                        value="${escapeHtml(diner.preferredCuisines.join(", "))}"
                    />
                </div>

                <div class="preference-field">
                    <label>Maximum Price Level (1-4)</label>
                    <input
                        name="maxPriceLevel"
                        type="number"
                        min="1"
                        max="4"
                        value="${diner.maxPriceLevel}"
                        required
                    />
                </div>

                <div class="preference-field">
                    <label>Dietary Restrictions</label>
                    <input
                        name="dietaryRestrictions"
                        type="text"
                        value="${escapeHtml(diner.dietaryRestrictions.join(", "))}"
                    />
                </div>

                <button class="primary" type="submit">
                    Save Preferences
                </button>
            </form>
        </div>
    `).join("");

    return `
        ${pageIntro("GROUP SETTINGS", "Keep everyone’s taste in the mix.", "Fine-tune preferences together so the next pick feels right for the whole table.", `${group.diners.length} diners`)}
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
        ${pageIntro("THE HAPPY MIDDLE", "One table. Everyone’s kind of night.", "Pick a group and we’ll rank the places that make the most people happy.", `${groups.length} groups ready`)}
        <section class="panel matching-panel">
            <h2>Find a Match</h2>
            <p class="muted">
                Select a dining group to find restaurants that suit everyone's preferences.
            </p>

            ${
                groups.length === 0
                    ? `
                        <div class="matching-empty">
                            <p>No dining groups available yet.</p>
                            <p class="muted">Create a dining group first to discover restaurants everyone will enjoy.</p>
                        </div>
                    `
                    : `
                        <form data-form="find-matches" class="matching-form">
                            <div class="matching-field">
                                <label for="matching-group">Select Dining Group</label>
                                <select id="matching-group" name="groupId" required>
                                    ${groupOptions}
                                </select>
                            </div>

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
        ? `
            <div class="matching-empty">
                <h3>No compatible restaurants found</h3>
                <p class="muted">
                    Try updating your group's preferences or adding more restaurants to your collection.
                </p>
            </div>
        `
        : `
            <div class="item-list matching-results">
                ${matches.map((match, index) => {
                    const percentage = (match.score * 100).toFixed(1);

                    return `
                        <div class="item-card match-card">
                            <div class="match-card-header">
                                <span class="match-rank">#${index + 1}</span>
                                ${index === 0
                                    ? '<span class="best-match">Best Match</span>'
                                    : ''
                                }
                            </div>

                            <h3>${escapeHtml(match.restaurant.name)}</h3>

                            <p class="muted match-cuisine">
                                ${escapeHtml(match.restaurant.cuisines.join(", "))}
                            </p>

                            <div class="compatibility-section">
                                <div class="compatibility-label">
                                    <span>Compatibility</span>
                                    <strong>${percentage}%</strong>
                                </div>
                                <div class="compatibility-track">
                                    <div
                                        class="compatibility-fill"
                                        style="width: ${percentage}%"
                                    ></div>
                                </div>
                            </div>

                            <div class="match-details">
                                <p>
                                    <span>Price level</span>
                                    <strong>${match.restaurant.priceLevel}/4</strong>
                                </p>
                                <p>
                                    <span>Rating</span>
                                    <strong>${match.restaurant.rating}/5</strong>
                                </p>
                                <p>
                                    <span>Dietary options</span>
                                    <strong>${escapeHtml(match.restaurant.dietaryOptions.join(", ") || "None")}</strong>
                                </p>
                            </div>
                        </div>
                    `;
                }).join("")}
            </div>
        `;

    return `
        ${pageIntro("THE VERDICT", "Your table has options.", "Here are the spots with the strongest overlap across your group’s preferences.", `${matches.length} matches`)}
        <section class="panel matching-results-panel">
            <h2>Matching Results</h2>
            <p class="muted">
                Here are the restaurants ranked by compatibility with your group.
            </p>

            ${matchCards}

            <button class="back-button" data-action="back-to-matching">
                ← Back to Matching
            </button>
        </section>
    `;
}
