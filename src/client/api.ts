import { err, ok, type Result } from "../result";

/**
 * Represents a restaurant returned by the backend.
 */
export type RestaurantData = {
    id: string;
    name: string;
    cuisines: string[];
    priceLevel: number;
    rating: number;
    dietaryOptions: string[];
};

/**
 * Represents a diner and their dining preferences.
 */
export type DinerData = {
    id: string;
    name: string;
    preferredCuisines: string[];
    maxPriceLevel: number;
    dietaryRestrictions: string[];
};

/**
 * Represents a dining group containing multiple diners.
 */
export type GroupData = {
    id: string;
    name: string;
    diners: DinerData[];
};

/**
 * Represents a restaurant matching result, including its compatibility score.
 */
export type MatchData = {
    restaurant: RestaurantData;
    score: number;
};

/**
 * Sends an HTTP request to the backend and converts the response
 * into a Result, handling HTTP errors and connection failures.
 *
 * @param path - The API endpoint to send the request to.
 * @param method - The HTTP method to use.
 * @param body - Optional request body to send as JSON.
 * @returns A Result containing the response data or an error message.
 */
async function request<T>(
    path: string,
    method: string,
    body?: unknown,
): Promise<Result<T, string>> {
    try {
        const response = await fetch(path, {
            method,
            headers: body === undefined ? undefined : { "Content-Type": "application/json" },
            body: body === undefined ? undefined : JSON.stringify(body),
        });

        const responseText = await response.text();
        let data: unknown = undefined;
        if (responseText.length > 0) {
            try {
                data = JSON.parse(responseText) as unknown;
            } catch {
                return err(`Server returned an unreadable response (${response.status}).`);
            }
        }

        if (!response.ok) {
            if (
                typeof data === "object" &&
                data !== null &&
                "error" in data &&
                typeof data.error === "string"
            ) {
                return err(data.error);
            }

            return err("The request failed with status " + response.status);
        }

        return ok(data as T);
    } catch (error) {
        return err(error instanceof Error ? `Request failed: ${error.message}` : "Request failed.");
    }
}

/**
 * Checks whether an unknown value matches the RestaurantData structure.
 *
 * @param value - The value to validate.
 * @returns True if the value is valid restaurant data, otherwise false.
 */
function isRestaurantData(value: unknown): value is RestaurantData {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const restaurant = value as Record<string, unknown>;

    return (
        typeof restaurant.id === "string" &&
        typeof restaurant.name === "string" &&
        Array.isArray(restaurant.cuisines) &&
        restaurant.cuisines.every((cuisine) => typeof cuisine === "string") &&
        typeof restaurant.priceLevel === "number" &&
        typeof restaurant.rating === "number" &&
        Array.isArray(restaurant.dietaryOptions) &&
        restaurant.dietaryOptions.every((option) => typeof option === "string")
    );
}

/**
 * Checks whether an unknown value matches the GroupData structure,
 * including the data of all its diners.
 *
 * @param value - The value to validate.
 * @returns True if the value is valid group data, otherwise false.
 */
function isGroupData(value: unknown): value is GroupData {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const group = value as Record<string, unknown>;

    return (
        typeof group.id === "string" &&
        typeof group.name === "string" &&
        Array.isArray(group.diners) &&
        group.diners.every((diner) => {
            if (typeof diner !== "object" || diner === null) {
                return false;
            }

            const data = diner as Record<string, unknown>;

            return (
                typeof data.id === "string" &&
                typeof data.name === "string" &&
                Array.isArray(data.preferredCuisines) &&
                data.preferredCuisines.every((cuisine) => typeof cuisine === "string") &&
                typeof data.maxPriceLevel === "number" &&
                Array.isArray(data.dietaryRestrictions) &&
                data.dietaryRestrictions.every((restriction) => typeof restriction === "string")
            );
        })
    );
}

/**
 * Retrieves all restaurants from the backend.
 *
 * @returns A Result containing the restaurant list on success,
 * or an error message if the request fails.
 */
export async function getRestaurants(): Promise<Result<RestaurantData[], string>> {
    const result = await request<unknown>("/api/restaurants", "GET");

    if (!result.ok) {
        return err(result.error);
    }

    if (
        !Array.isArray(result.value) ||
        !result.value.every(isRestaurantData)
    ) {
        return err("Invalid restaurant data received from server.");
    }

    return ok(result.value);
}

/**
 * Adds a new restaurant to the backend.
 *
 * @param restaurant - The restaurant data to create.
 * @returns A Result containing the created restaurant or an error message.
 */
export async function addRestaurant(restaurant: RestaurantData): Promise<Result<RestaurantData, string>> {
    const result = await request<unknown>("/api/restaurants", "POST", restaurant);

    if (!result.ok) {
        return err(result.error);
    }

    if (!isRestaurantData(result.value)) {
        return err("Invalid restaurant data received from server.");
    }

    return ok(result.value);
}

/**
 * Removes a restaurant from the backend using its ID.
 *
 * @param id - The ID of the restaurant to remove.
 * @returns A Result containing undefined on success or an error message.
 */
export async function removeRestaurant(id: string): Promise<Result<void, string>> {
    const result = await request<unknown>(
        "/api/restaurants/" + encodeURIComponent(id) + "/remove",
        "POST",
    );

    if (!result.ok) {
        return err(result.error);
    }

    if (
        typeof result.value !== "object" ||
        result.value === null ||
        !("message" in result.value) ||
        typeof result.value.message !== "string"
    ) {
        return err("Invalid response received from server.");
    }
    
    return ok(undefined);
}

/**
 * Creates a new dining group in the backend.
 *
 * @param group - The group data, including its diners and their preferences.
 * @returns A Result containing the created group or an error message.
 */
export async function createGroup(group: GroupData): Promise<Result<GroupData, string>> {
    const result = await request<unknown>("/api/groups", "POST", group);

    if (!result.ok) {
        return err(result.error);
    }

    if (!isGroupData(result.value)) {
        return err("Invalid group data received from server.");
    }

    return ok(result.value);
}

/**
 * Retrieves a dining group from the backend using its ID.
 *
 * @param groupId - The ID of the group to retrieve.
 * @returns A Result containing the requested group or an error message.
 */
export async function getGroup(groupId: string): Promise<Result<GroupData, string>> {
    const result = await request<unknown>(
        "/api/groups/" + encodeURIComponent(groupId),
        "GET",
    );

    if (!result.ok) {
        return err(result.error);
    }

    if (!isGroupData(result.value)) {
        return err("Invalid group data received from server.");
    }

    return ok(result.value);
}

/**
 * Retrieves all dining groups from the backend.
 * 
 * @returns A Result containing the group list on success,
 * or an error message if the request fails.
 */
export async function getGroups(): Promise<Result<GroupData[], string>> {
    const result = await request<unknown>("/api/groups", "GET");

    if (!result.ok) {
        return err(result.error);
    }

    if (
        !Array.isArray(result.value) ||
        !result.value.every(isGroupData)
    ) {
        return err("Invalid group data received from server.");
    }

    return ok(result.value);
}

/**
 * Updates a diner's preferences within an existing dining group.
 *
 * @param groupId - The ID of the dining group.
 * @param dinerId - The ID of the diner whose preferences will be updated.
 * @param preferredCuisines - The diner's preferred cuisines.
 * @param maxPriceLevel - The diner's maximum acceptable price level.
 * @param dietaryRestrictions - The diner's dietary restrictions.
 * @returns A Result containing the updated group or an error message.
 */
export async function updateDinerPreferences(
    groupId: string,
    dinerId: string,
    preferredCuisines: string[],
    maxPriceLevel: number,
    dietaryRestrictions: string[],
): Promise<Result<GroupData, string>> {
    const result = await request<unknown>(
        "/api/groups/" + encodeURIComponent(groupId) + "/diners/" + encodeURIComponent(dinerId) + "/preferences",
        "PUT",
        {
            preferredCuisines,
            maxPriceLevel,
            dietaryRestrictions,
        },
    );

    if (!result.ok) {
        return err(result.error);
    }

    if (!isGroupData(result.value)) {
        return err("Invalid group data received from server.");
    }

    return ok(result.value);
}

/**
 * Retrieves restaurant matches for a dining group.
 *
 * @param group - The dining group to generate matches for.
 * @returns A Result containing the matching restaurants and their scores,
 * or an error message if the request fails.
 */
export async function getMatches(group: GroupData): Promise<Result<MatchData[], string>> {
    const result = await request<unknown>(
        "/api/matches",
        "POST",
        { group },
    );

    if (!result.ok) {
        return err(result.error);
    }

    if (
        !Array.isArray(result.value) ||
        !result.value.every((match) => {
            if (typeof match !== "object" || match === null) {
                return false;
            }

            const data = match as Record<string, unknown>;

            return (
                isRestaurantData(data.restaurant) &&
                typeof data.score === "number" &&
                Number.isFinite(data.score) &&
                data.score >= 0 &&
                data.score <= 1
            );
        })
    ) {
        return err("Invalid matching data received from server.");
    }
    
    return ok(result.value as MatchData[]);
}
