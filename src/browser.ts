import {
    addRestaurant,
    getRestaurants,
    removeRestaurant,
    type RestaurantData,
} from "./client/api";

import { renderRestaurants } from "./view/view";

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
            this.showMessage(result.error, "error");
            return;
        }

        await this.showRestaurants();
        this.showMessage("Restaurant added successfully!", "success");
    }

    /**
     * Removes a restaurant using its ID.
     * 
     * @param id - The ID of the restaurant to remove.
     */
    private async handleRemoveRestaurant(id: string): Promise<void> {
        const result = await removeRestaurant(id);

        if (!result.ok) {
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
        messageElement.textContent = message;

        this.app.prepend(messageElement);
    }
}

new VennApp();