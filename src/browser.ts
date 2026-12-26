import {
    addRestaurant,
    getRestaurants,
    removeRestaurant,
    getGroups,
    getGroup,
    createGroup,
    updateDinerPreferences,
    getMatches,
    type RestaurantData,
    type GroupData,
    type DinerData,
} from "./client/api";

import { 
    renderGroups, 
    renderRestaurants, 
    renderGroupDetails,
    renderMatching,
    renderMatches,
 } from "./view/view";

/**
 * Controls the browser UI and connects the API client to the views.
 */
class VennApp {
    private readonly app: HTMLElement;

    constructor() {
        const app = document.querySelector<HTMLElement>("#app");

        if (!app) {
            throw new Error("Could not find the app element.");
        }

        this.app = app;

        this.setupNavigation();
        this.showRestaurants();
    }

    /**
     * Loads restaurants from the backend and displays the collection.
     */
    private async showRestaurants(): Promise<void> {
        this.app.innerHTML = "<p>Loading restaurants...</p>";

        const result = await getRestaurants();

        if (!result.ok) {
            this.app.innerHTML = "";
            this.showMessage(result.error, "error");
            return;
        }

        this.renderRestaurantPage(result.value);
    }

    /**
     * Renders the restaurant collection and attaches its event listeners.
     * 
     * @param restaurants - The restaurants to display
     */
    private renderRestaurantPage(restaurants: RestaurantData[]): void {
        this.app.innerHTML = renderRestaurants(restaurants);

        const form = this.app.querySelector<HTMLFormElement>(
            '[data-form="add-restaurant"]',
        );

        form?.addEventListener("submit", (event) => {
            event.preventDefault();
            void this.handleAddRestaurant(form);
        });

        const addDialog = this.app.querySelector<HTMLDialogElement>("[data-dialog='add-restaurant']");
        this.app.querySelectorAll<HTMLButtonElement>("[data-action='open-add-restaurant']").forEach((button) => {
            button.addEventListener("click", () => {
                const message = addDialog?.querySelector<HTMLElement>("[data-dialog-message]");
                if (message) {
                    message.hidden = true;
                    message.textContent = "";
                }
                addDialog?.showModal();
            });
        });
        this.app.querySelectorAll<HTMLButtonElement>("[data-action='close-add-restaurant']").forEach((button) => {
            button.addEventListener("click", () => addDialog?.close());
        });
        addDialog?.addEventListener("click", (event) => {
            if (event.target === addDialog) addDialog.close();
        });

        const removeButtons = this.app.querySelectorAll<HTMLButtonElement>(
            '[data-action="remove-restaurant"]',
        );

        removeButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const id = button.dataset.id;

                if (id) {
                    void this.handleRemoveRestaurant(id);
                }
            });
        });

        const search = this.app.querySelector<HTMLInputElement>("[data-restaurant-search]");
        search?.addEventListener("input", () => {
            const query = search.value.trim().toLowerCase();
            const cards = this.app.querySelectorAll<HTMLElement>("[data-restaurant-card]");
            let visible = 0;
            cards.forEach((card) => {
                const matches = card.dataset.search?.includes(query) ?? false;
                card.hidden = !matches;
                if (matches) visible += 1;
            });
            const noResults = this.app.querySelector<HTMLElement>("[data-no-results]");
            if (noResults) noResults.hidden = visible > 0;
        });
    }

    /**
     * Creates a restaurant using the submitted form data.
     * 
     * @param form - The restaurant creation form.
     */
    private async handleAddRestaurant(form: HTMLFormElement): Promise<void> {
        const formData = new FormData(form);

        const restaurant: RestaurantData = {
            id: crypto.randomUUID(),
            name: String(formData.get("name")).trim(),
            cuisines: String(formData.get("cuisines"))
                .split(",")
                .map((cuisine) => cuisine.trim())
                .filter((cuisine) => cuisine.length > 0),
            priceLevel: Number(formData.get("priceLevel")),
            rating: Number(formData.get("rating")),
            dietaryOptions: String(formData.get("dietaryOptions") ?? "")
                .split(",")
                .map((option) => option.trim())
                .filter((option) => option.length > 0),
        };

        const result = await addRestaurant(restaurant);

        if (!result.ok) {
            const message = this.app.querySelector<HTMLElement>("[data-dialog-message]");
            if (message) {
                message.textContent = result.error;
                message.hidden = false;
            }
            return;
        }

        this.app.querySelector<HTMLDialogElement>("[data-dialog='add-restaurant']")?.close();
        await this.showRestaurants();
        this.showMessage("Restaurant added successfully!", "success");
    }

    /**
     * Removes a restaurant using its ID.
     * 
     * @param id - The ID of the restaurant to remove.
     */
    private async handleRemoveRestaurant(id: string): Promise<void> {
        const button = this.app.querySelector<HTMLButtonElement>(
            `[data-action="remove-restaurant"][data-id="${CSS.escape(id)}"]`,
        );
        if (button?.disabled) return;
        if (button) {
            button.disabled = true;
            button.textContent = "Removing…";
        }
        const result = await removeRestaurant(id);

        if (!result.ok) {
            if (button) {
                button.disabled = false;
                button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 3v6m4-6v6"/></svg>';
            }
            this.showMessage(result.error, "error");
            return;
        }

        await this.showRestaurants();
        this.showMessage("Restaurant removed successfully!", "success");
    }

    /**
     * Displays a success or error message to the user.
     * 
     * @param message - The message to display.
     * @param type - The message type.
     */
    private showMessage(message: string, type: "success" | "error"): void {
        const messageElement = document.createElement("div");

        messageElement.className = `message ${type}`;
        messageElement.setAttribute("role", type === "error" ? "alert" : "status");
        messageElement.setAttribute("aria-live", type === "error" ? "assertive" : "polite");
        messageElement.textContent = message;

        this.app.prepend(messageElement);
    }

    /**
     * Adds another set of diner preference fields to the group form.
     */
    private addDinerFields(): void {
        const dinerFields = this.app.querySelector<HTMLElement>("#diner-fields");

        if (!dinerFields) {
            return;
        }

        const dinerNumber = dinerFields.querySelectorAll(".diner-form").length + 1;

        const dinerForm = document.createElement("div");
        dinerForm.className = "diner-form item-card";

        dinerForm.innerHTML = `
            <div class="diner-header">
                <h3>Diner ${dinerNumber}</h3>
                <button
                    type="button"
                    class="remove-diner"
                    data-action="remove-diner"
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
                                >
                                    <option value="1">1 · $ · Budget</option>
                                    <option value="2">2 · $$ · Casual</option>
                                    <option value="3" selected>3 · $$$ · Special</option>
                                    <option value="4">4 · $$$$ · Fine dining</option>
                                </select>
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
        `;

        dinerFields.append(dinerForm);
    }

    /**
     * Sets up navigation between the application pages.
     */
    private setupNavigation(): void {
        const navButtons = document.querySelectorAll<HTMLButtonElement>(
            "nav button[data-page]",
        );

        navButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const page = button.dataset.page;
                const currentPage = document.querySelector<HTMLElement>("[data-current-page]");
                if (currentPage) currentPage.textContent = button.textContent?.trim() ?? "Workspace";

                navButtons.forEach((navButton) => {
                    navButton.classList.remove("active");
                    navButton.removeAttribute("aria-current");
                });

                button.classList.add("active");
                button.setAttribute("aria-current", "page");

                if (page === "restaurants") {
                    void this.showRestaurants();
                } else if (page === "groups") {
                    void this.showGroups();
                } else if (page === "matching") {
                    void this.showMatching();
                }
            });
        });
    }

    /**
     * Loads dining groups and displays the matching page.
     */
    private async showMatching(): Promise<void> {
        this.app.innerHTML = "<p>Loading dining groups...</p>";

        const result = await getGroups();

        if (!result.ok) {
            this.app.innerHTML = "";
            this.showMessage(result.error, "error");
            return;
        }

        this.app.innerHTML = renderMatching(result.value);

        const form = this.app.querySelector<HTMLFormElement>(
            '[data-form="find-matches"]',
        );

        form?.addEventListener("submit", (event) => {
            event.preventDefault();
            void this.handleFindMatches(form);
        });
    }

    /**
     * Finds restaurants compatible with the selected dining group.
     *
     * @param form - The matching form containing the selected group ID.
     */
    private async handleFindMatches(form: HTMLFormElement): Promise<void> {
        const formData = new FormData(form);
        const groupId = String(formData.get("groupId"));

        // Find compatible restaurants for the group.
        this.app.innerHTML = "<p>Finding restaurant matches...</p>";

        // Retrieve the selected group.
        const groupResult = await getGroup(groupId);

        if (!groupResult.ok) {
            this.showMessage(groupResult.error, "error");
            return;
        }

        const matchResult = await getMatches(groupResult.value);

        if (!matchResult.ok) {
            this.app.innerHTML = "";
            this.showMessage(matchResult.error, "error");
            return;
        }

        // Display the matching results.
        this.app.innerHTML = renderMatches(matchResult.value);

        const backButton = this.app.querySelector<HTMLButtonElement>(
            '[data-action="back-to-matching"]',
        );

        backButton?.addEventListener("click", () => {
            void this.showMatching();
        });
    }

    /**
     * Loads dining groups from the backend and displays them.
     */
    private async showGroups(): Promise<void> {
        this.app.innerHTML = "<p>Loading dining groups...</p>";

        const result = await getGroups();

        if (!result.ok) {
            this.app.innerHTML = "";
            this.showMessage(result.error, "error");
            return;
        }

        this.renderGroupsPage(result.value);
    }

    /**
     * Renders the dining groups page and attaches its event listeners.
     *
     * @param groups - The dining groups to display.
     */
    private renderGroupsPage(groups: GroupData[]): void {
        this.app.innerHTML = renderGroups(groups);

        const addDialog = this.app.querySelector<HTMLDialogElement>("[data-dialog='add-group']");
        this.app.querySelectorAll<HTMLButtonElement>("[data-action='open-add-group']").forEach((button) => {
            button.addEventListener("click", () => {
                const message = addDialog?.querySelector<HTMLElement>("[data-dialog-message]");
                if (message) {
                    message.hidden = true;
                    message.textContent = "";
                }
                addDialog?.showModal();
            });
        });
        this.app.querySelectorAll<HTMLButtonElement>("[data-action='close-add-group']").forEach((button) => {
            button.addEventListener("click", () => addDialog?.close());
        });
        addDialog?.addEventListener("click", (event) => {
            if (event.target === addDialog) addDialog.close();
        });

        const dinerFields = this.app.querySelector<HTMLElement>(
            "#diner-fields",
        );

        dinerFields?.addEventListener("click", (event) => {
            if (!(event.target instanceof Element)) {
                return;
            }

            const removeButton = event.target.closest<HTMLButtonElement>(
                '[data-action="remove-diner"]',
            );

            if (!removeButton || removeButton.disabled) {
                return;
            }

            const dinerCard = removeButton.closest(".diner-form");

            dinerCard?.remove();

            // Update diner numbers and prevent removing the first diner.
            const dinerCards = dinerFields.querySelectorAll(".diner-form");

            dinerCards.forEach((card, index) => {
                const heading = card.querySelector("h3");
                const button = card.querySelector<HTMLButtonElement>(
                    '[data-action="remove-diner"]',
                );

                if (heading) {
                    heading.textContent = `Diner ${index + 1}`;
                }

                if (button) {
                    button.disabled = index === 0;
                }
            });
        });

        const addDinerButton = this.app.querySelector<HTMLButtonElement>(
            '[data-action="add-diner"]',
        );

        addDinerButton?.addEventListener("click", () => {
            this.addDinerFields();
        });

        const form = this.app.querySelector<HTMLFormElement>(
            '[data-form="create-group"]',
        );

        form?.addEventListener("submit", (event) => {
            event.preventDefault();
            void this.handleCreateGroup(form);
        });

        const viewButtons = this.app.querySelectorAll<HTMLButtonElement>(
            '[data-action="view-group"]',
        );

        viewButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const id = button.dataset.id;

                if (id) {
                    void this.showGroupDetails(id);
                }
            });
        });
        }

    /**
     * Creates a dining group using the submitted form data.
     *
     * @param form - The dining group creation form.
     */
    private async handleCreateGroup(form: HTMLFormElement): Promise<void> {
        const formData = new FormData(form);

        const names = formData.getAll("dinerName");
        const cuisines = formData.getAll("preferredCuisines");
        const priceLevels = formData.getAll("maxPriceLevel");
        const restrictions = formData.getAll("dietaryRestrictions");

        const diners: DinerData[] = names.map((name, index) => ({
            id: crypto.randomUUID(),
            name: String(name).trim(),
            preferredCuisines: String(cuisines[index] ?? "")
                .split(",")
                .map((cuisine) => cuisine.trim())
                .filter((cuisine) => cuisine.length > 0),
            maxPriceLevel: Number(priceLevels[index]),
            dietaryRestrictions: String(restrictions[index] ?? "")
                .split(",")
                .map((restriction) => restriction.trim())
                .filter((restriction) => restriction.length > 0),
        }));

        const group: GroupData = {
            id: crypto.randomUUID(),
            name: String(formData.get("groupName")).trim(),
            diners,
        };

        const result = await createGroup(group);

        if (!result.ok) {
            const message = this.app.querySelector<HTMLElement>("[data-dialog='add-group'] [data-dialog-message]");
            if (message) {
                message.textContent = result.error;
                message.hidden = false;
            } else {
                this.showMessage(result.error, "error");
            }
            return;
        }

        this.app.querySelector<HTMLDialogElement>("[data-dialog='add-group']")?.close();
        await this.showGroups();
        this.showMessage("Dining group created successfully!", "success");
    }


    /**
     * Loads and displays the details of a dining group.
     *
     * @param groupId - The ID of the group to display.
     */
    private async showGroupDetails(groupId: string): Promise<void> {
        this.app.innerHTML = "<p>Loading group details...</p>";

        const result = await getGroup(groupId);

        if (!result.ok) {
            this.app.innerHTML = "";
            this.showMessage(result.error, "error");
            return;
        }

        this.app.innerHTML = renderGroupDetails(result.value);

        const preferenceForms = this.app.querySelectorAll<HTMLFormElement>(
            '[data-form="update-diner-preferences"]',
        );

        preferenceForms.forEach((form) => {
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                void this.handleUpdatePreferences(form);
            });
        });

        const backButton = this.app.querySelector<HTMLButtonElement>(
            '[data-action="back-to-groups"]',
        );

        backButton?.addEventListener("click", () => {
            void this.showGroups();
        });
    }

    /**
     * Updates a diner's preferences using the submitted form data.
     *
     * @param form - The diner's preference form.
     */
    private async handleUpdatePreferences(form: HTMLFormElement): Promise<void> {
        const formData = new FormData(form);

        const groupId = form.dataset.groupId;
        const dinerId = form.dataset.dinerId;

        if (!groupId || !dinerId) {
            this.showMessage("Missing group or diner ID.", "error");
            return;
        }

        const preferredCuisines = String(formData.get("preferredCuisines") ?? "")
            .split(",")
            .map((cuisine) => cuisine.trim())
            .filter((cuisine) => cuisine.length > 0);

        const maxPriceLevel = Number(formData.get("maxPriceLevel"));

        const dietaryRestrictions = String(formData.get("dietaryRestrictions") ?? "")
            .split(",")
            .map((restriction) => restriction.trim())
            .filter((restriction) => restriction.length > 0);

        const result = await updateDinerPreferences(
            groupId,
            dinerId,
            preferredCuisines,
            maxPriceLevel,
            dietaryRestrictions,
        );

        if (!result.ok) {
            this.showMessage(result.error, "error");
            return;
        }

        await this.showGroupDetails(groupId);
        this.showMessage("Diner preferences updated successfully!", "success");
    }
}

new VennApp();
