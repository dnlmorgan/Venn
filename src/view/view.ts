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

function pageIntro(kicker: string, title: string, description: string, badge: string, action?: string): string {
    const actionName = action === "Add a restaurant" ? "open-add-restaurant" : action === "Add a dining group" ? "open-add-group" : "";
    return `
        <section class="page-intro">
            <div class="intro-copy">
                <p class="eyebrow">${escapeHtml(kicker)}</p>
                <h2>${escapeHtml(title)}</h2>
                <p>${escapeHtml(description)}</p>
            </div>
            <span class="intro-badge">${escapeHtml(badge)}</span>
            ${actionName ? `<button class="intro-action" type="button" data-action="${actionName}"><span aria-hidden="true">+</span>${escapeHtml(action ?? "")}</button>` : ""}
        </section>
    `;
}

const cuisines = ["American", "Caribbean", "Chinese", "Greek", "Indian", "Italian", "Japanese", "Korean", "Mexican", "Middle Eastern", "Seafood", "Thai", "Vietnamese"];
const dietaryChoices = ["Dairy-free", "Gluten-free", "Halal", "Kosher", "Nut-free", "Vegetarian", "Vegan"];

function curatedList(id: string, options: string[]): string {
    return `<datalist id="${id}">${options.map((option) => `<option value="${escapeHtml(option)}"></option>`).join("")}</datalist>`;
}

function priceOptions(selected?: number): string {
    return [1, 2, 3, 4].map((level) => `<option value="${level}" ${selected === level ? "selected" : ""}>${level} · ${"$".repeat(level)}${[" · Budget", " · Casual", " · Special", " · Fine dining"][level - 1]}</option>`).join("");
}

/**
 * Renders the restaurant collection page.
 * 
 * @param restaurants - The restaurants to display.
 * @returns HTML markup for the restaurant collection page.
 */
export function renderRestaurants(restaurants: RestaurantData[]): string {
    const restaurantCards = restaurants.length === 0
        ? `<div class="restaurant-empty"><span class="empty-icon" aria-hidden="true">+</span><h3>Your shortlist starts here</h3><p class="muted">Add a restaurant and give your group a delicious place to start.</p><button class="primary" type="button" data-action="open-add-restaurant">Add a restaurant</button></div>`
        : `
            <div class="item-list restaurant-list" data-restaurant-list>
                ${restaurants.map((restaurant) => `
                    <article class="item-card restaurant-card" data-restaurant-card data-search="${escapeHtml(`${restaurant.name} ${restaurant.cuisines.join(" ")} ${restaurant.dietaryOptions.join(" ")}`.toLowerCase())}">
                        <div class="restaurant-card-top">
                            <div class="restaurant-mark" aria-hidden="true">${escapeHtml(restaurant.name.trim().charAt(0).toUpperCase())}</div>
                            <button class="remove-restaurant" type="button" aria-label="Remove ${escapeHtml(restaurant.name)}" title="Remove restaurant" data-action="remove-restaurant" data-id="${escapeHtml(restaurant.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 3v6m4-6v6"/></svg></button>
                        </div>
                        <h3>${escapeHtml(restaurant.name)}</h3>
                        <p class="muted restaurant-cuisines">
                            ${escapeHtml(restaurant.cuisines.join(" · "))}
                        </p>
                        <div class="restaurant-facts"><span class="restaurant-rating"><span aria-hidden="true">★</span> ${restaurant.rating.toFixed(1)} <span class="muted">/ 5</span></span><span class="restaurant-price">${"$".repeat(restaurant.priceLevel)}<span class="muted">${"$".repeat(4 - restaurant.priceLevel)}</span></span></div>
                        ${restaurant.dietaryOptions.length > 0 ? `<p class="dietary-tags">${restaurant.dietaryOptions.map((option) => `<span>${escapeHtml(option)}</span>`).join("")}</p>` : ""}
                    </article>
                `).join("")}
                <p class="muted restaurant-no-results" data-no-results hidden>No restaurants match that search.</p>
            </div>
        `;
    
    return `
        ${pageIntro("YOUR SHARED SHORTLIST", "Good plans start with good food.", "Save the places your group loves. We’ll help you land on one everyone’s into.", `${restaurants.length} spots`, "Add a restaurant")}
        <section class="panel">
            <div class="section-heading">
                <div><p class="eyebrow">THE LIST</p><h2>Places to try</h2><p class="muted">Shared with everyone in your group.</p></div>
                <span class="collection-count">${restaurants.length} ${restaurants.length === 1 ? "place" : "places"}</span>
            </div>
            ${restaurants.length > 0 ? `<label class="restaurant-search"><span aria-hidden="true">⌕</span><input type="search" data-restaurant-search placeholder="Search places or cuisines" aria-label="Search restaurants or cuisines" /></label>` : ""}

            ${restaurantCards}
        </section>

        <dialog class="product-dialog" data-dialog="add-restaurant" aria-labelledby="add-restaurant-title">
            <div class="dialog-heading">
                <div><p class="eyebrow">ADD TO THE LIST</p><h2 id="add-restaurant-title">Add a restaurant</h2><p class="muted">A few details help your group find it later.</p></div>
                <button class="dialog-close" type="button" data-action="close-add-restaurant" aria-label="Close dialog">×</button>
            </div>
            <p class="dialog-message" data-dialog-message role="alert" hidden></p>
            ${curatedList("cuisine-options", cuisines)}
            ${curatedList("dietary-options", dietaryChoices)}
            <form data-form="add-restaurant" class="product-form">
                <div>
                    <label for="restaurant-name">Restaurant name</label><br />
                    <input
                        id="restaurant-name"
                        name="name"
                        type="text"
                        placeholder="e.g. Saku"
                        required
                    />
                </div>

                <div>
                    <label for="restaurant-cuisines">Cuisines</label><br />
                    <input
                        id="restaurant-cuisines"
                        name="cuisines"
                        type="text"
                        list="cuisine-options"
                        placeholder="Type a cuisine or choose a suggestion"
                        required
                    />
                </div>

                <div>
                    <label for="restaurant-price">Price range</label><br />
                    <select
                        id="restaurant-price"
                        name="priceLevel"
                        required
                    ><option value="" disabled selected>Select price range</option>${priceOptions()}</select>
                </div>

                <div>
                    <label for="restaurant-rating">Rating out of 5</label><br />
                    <input
                        id="restaurant-rating"
                        name="rating"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        placeholder="4.2"
                        required
                    />
                </div>
                <div class="form-field-wide">
                    <label for="restaurant-dietary">Dietary options</label><br />
                    <input
                        id="restaurant-dietary"
                        name="dietaryOptions"
                        type="text"
                        list="dietary-options"
                        placeholder="Optional · Vegan, Gluten-free"
                    />
                </div>

                <div class="dialog-actions"><button class="secondary-button" type="button" data-action="close-add-restaurant">Cancel</button><button class="primary" type="submit">Save restaurant</button></div>
            </form>
        </dialog>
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
        ? `<div class="group-empty"><p class="muted">No tables yet. Start one and invite everyone’s taste into the mix.</p><button class="primary" type="button" data-action="open-add-group">Create a dining group</button></div>`
        : `
            <div class="item-list group-list">
                ${groups.map((group) => `
                    <article class="item-card group-card">
                        <div class="group-card-heading"><span class="group-mark" aria-hidden="true">${escapeHtml(group.name.trim().charAt(0).toUpperCase())}</span><span class="group-count">${group.diners.length} ${group.diners.length === 1 ? "person" : "people"}</span></div>
                        <h3>${escapeHtml(group.name)}</h3>
                        <button
                            class="group-open"
                            data-action="view-group"
                            data-id="${escapeHtml(group.id)}"
                        >
                            Open group <span aria-hidden="true">↗</span>
                        </button>
                    </article>
                `).join("")}
            </div>
        `;

    return `
        ${pageIntro("YOUR PEOPLE", "Make room at the table.", "Add everyone’s tastes once. Venn will find the overlap when it’s time to choose.", `${groups.length} ${groups.length === 1 ? "group" : "groups"}`, "Add a dining group")}
        <section class="panel groups-panel">
            <div class="section-heading"><div><p class="eyebrow">YOUR TABLES</p><h2>Your dining groups</h2><p class="muted">Pick a table to see everyone’s tastes.</p></div><span class="collection-count">${groups.length} ${groups.length === 1 ? "group" : "groups"}</span></div>
            ${groupList}
        </section>

        <dialog class="product-dialog group-dialog" data-dialog="add-group" aria-labelledby="add-group-title">
            <div class="dialog-heading">
                <div><p class="eyebrow">START A TABLE</p><h2 id="add-group-title">Create a dining group</h2><p class="muted">Add the people you usually eat with. You can tune preferences later.</p></div>
                <button class="dialog-close" type="button" data-action="close-add-group" aria-label="Close dialog">×</button>
            </div>
            <p class="dialog-message" data-dialog-message role="alert" hidden></p>
            ${curatedList("cuisine-options", cuisines)}
            ${curatedList("dietary-options", dietaryChoices)}
            <form data-form="create-group" class="product-form group-product-form">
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
                                list="cuisine-options"
                                placeholder="Japanese, Korean, Chinese"
                            />
                        </div>

                        <div class="diner-field">
                            <label>Maximum Price Level (1-4)</label>
                            <select
                                name="maxPriceLevel"
                                required
                            >${priceOptions(3)}</select>
                        </div>

                        <div class="diner-field">
                            <label>Dietary Restrictions</label>
                            <input
                                name="dietaryRestrictions"
                                type="text"
                                list="dietary-options"
                                placeholder="Vegetarian, Gluten-Free"
                            />
                        </div>
                    </div>
                </div>

                <div class="group-form-actions"><button class="add-diner-action" type="button" data-action="add-diner"><span aria-hidden="true">+</span> Add another person</button><div class="dialog-actions"><button class="secondary-button" type="button" data-action="close-add-group">Cancel</button><button class="primary" type="submit">Create group</button></div></div>
            </form>
        </dialog>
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
        <article class="item-card member-card">
            <div class="member-card-heading"><span class="member-mark" aria-hidden="true">${escapeHtml(diner.name.trim().charAt(0).toUpperCase())}</span><h3>${escapeHtml(diner.name)}</h3></div>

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
                        list="cuisine-options"
                        value="${escapeHtml(diner.preferredCuisines.join(", "))}"
                    />
                </div>

                <div class="preference-field">
                    <label>Maximum Price Level (1-4)</label>
                    <select
                        name="maxPriceLevel"
                        required
                    >${priceOptions(diner.maxPriceLevel)}</select>
                </div>

                <div class="preference-field">
                    <label>Dietary Restrictions</label>
                    <input
                        name="dietaryRestrictions"
                        type="text"
                        list="dietary-options"
                        value="${escapeHtml(diner.dietaryRestrictions.join(", "))}"
                    />
                </div>

                <button class="primary" type="submit">
                    Save Preferences
                </button>
            </form>
        </article>
    `).join("");

    return `
        ${pageIntro("GROUP SETTINGS", "Keep everyone’s taste in the mix.", "Fine-tune preferences together so the next pick feels right for the whole table.", `${group.diners.length} diners`)}
        <section class="panel group-details-panel">
            ${curatedList("cuisine-options", cuisines)}
            ${curatedList("dietary-options", dietaryChoices)}
            <button class="back-link" data-action="back-to-groups">
                <span aria-hidden="true">←</span> All dining groups
            </button>

            <div class="detail-heading"><div><p class="eyebrow">YOUR TABLE</p><h2>${escapeHtml(group.name)}</h2><p class="muted">Set preferences for each person in this group.</p></div><span class="collection-count">${group.diners.length} ${group.diners.length === 1 ? "person" : "people"}</span></div>

            <div class="section-heading member-section-heading"><div><h3>People & preferences</h3></div></div>
            <div class="item-list member-list">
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
            <div class="section-heading"><div><p class="eyebrow">THE SHORTLIST</p><h2>Choose your table</h2><p class="muted">We’ll compare your saved places with the group’s preferences.</p></div></div>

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
            <div class="section-heading"><div><p class="eyebrow">THE SHORTLIST</p><h2>Best fits for your table</h2><p class="muted">Ranked by how well each place fits your group’s preferences.</p></div><span class="collection-count">${matches.length} ${matches.length === 1 ? "match" : "matches"}</span></div>

            ${matchCards}

            <button class="back-button" data-action="back-to-matching">
                ← Back to Matching
            </button>
        </section>
    `;
}
