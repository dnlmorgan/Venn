import { Restaurant, RestaurantCollection } from "../restaurant";
import { err, ok, type Result } from "../result";
import { readJsonFile, writeJsonFile } from "./persistence";
import { Group } from "../group";

type RestaurantData = {
	id: string;
	name: string;
	cuisines: string[];
	priceLevel: number;
	rating: number;
	dietaryOptions: string[];
};

export type AppService = {
	name: string;
	collection: RestaurantCollection;
	groups: Group[];
	filePath: string;
	save: () => Promise<Result<void, string>>;
};

/**
 * Checks whether a value is an array containing only strings.
 */
function isStringArray(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * Checks whether saved data has the expected restaurant structure.
 * 
 * @param value The value to check.
 * @returns True if the value is a valid RestaurantData object, false otherwise.
 */
function isRestaurantData(value: unknown): value is RestaurantData {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	if (!("id" in value) || typeof value.id !== "string") {
		return false;
	}

	if (!("name" in value) || typeof value.name !== "string") {
		return false;
	}

	if (!("cuisines" in value) || !isStringArray(value.cuisines)) {
		return false;
	}

	if (!("priceLevel" in value) || typeof value.priceLevel !== "number") {
		return false;
	}

	if (!("rating" in value) || typeof value.rating !== "number") {
		return false;
	}

	if (!("dietaryOptions" in value) || !isStringArray(value.dietaryOptions)) {
		return false;
	}

	return true;
}

/**
 * Loads the restaurant collection from a JSON file.
 * 
 * @param filePath The path to the saved restaurant data.
 * @returns A Result containing the RestaurantCollection or an error message.
 */
async function loadCollection(filePath: string): Promise<Result<RestaurantCollection, string>> {
	const file = await readJsonFile(filePath);

	if (!file.ok) {
		return err(file.error);
	}

	// No file means this is the first startup.
	if (file.value === undefined) {
		return ok(new RestaurantCollection([]));
	}

	// Check the overall structure of the saved collection.
	if (
		typeof file.value !== "object" ||
		file.value === null ||
		!("restaurants" in file.value) ||
		!Array.isArray(file.value.restaurants)
	) {
		return err("Saved restaurant collection has an invalid format.");
	}

	try {
		const restaurants: Restaurant[] = [];

		for (const data of file.value.restaurants) {
			if (!isRestaurantData(data)) {
				return err("Saved restaurant data has an invalid format.");
			}

			// Reconstruct actual Restaurant instances.
			restaurants.push(
				new Restaurant(data.id, data.name, data.cuisines, data.priceLevel, data.rating, data.dietaryOptions),
			);
		}

		// The collection constructor also checks duplicate IDs.
		return ok(new RestaurantCollection(restaurants));
	} catch (error) {
		if (error instanceof Error) {
			return err("Could not load saved restaurants: " + error.message);
		} else {
			return err("An unknown error occurred while loading restaurants.");
		}
	}
}

/**
 * Creates an application service with a restaurant collection and save path.
 * 
 * @param collection Initial restaurant collection.
 * @param filePath Path to save the restaurant collection.
 * @returns The application service.
 */
export function createAppService(collection: RestaurantCollection, filePath: string): AppService {
	const service: AppService = {
		name: "210-project",
		collection,
		groups: [],
		filePath,

		save: async () => {
			const data = {
				restaurants: service.collection.restaurants.map((restaurant) => ({
					id: restaurant.id,
					name: restaurant.name,
					cuisines: restaurant.cuisines,
					priceLevel: restaurant.priceLevel,
					rating: restaurant.rating,
					dietaryOptions: restaurant.dietaryOptions,
				})),
			};

			return await writeJsonFile(service.filePath, data);
		},
	};

	return service;
}

/**
 * Builds the service when the server starts.
 * Loads saved restaurants if a file exists.
 * 
 * @param filePath Path to the saved restaurant data.
 * @returns The application service.
 * @throws Error if loading the saved data fails.
 */
export async function startService(filePath = "data/restaurants.json"): Promise<AppService> {
	const loaded = await loadCollection(filePath);

	if (!loaded.ok) {
		console.warn("Could not load saved restaurants. Starting with an empty collection. Error:", loaded.error);

		return createAppService(new RestaurantCollection([]), filePath);
	}

	return createAppService(loaded.value, filePath);
}

// /**
//  * The state your handlers work on. Every handler receives this state.
//  *
//  * Currently, just a name. In Phase 2, you can make it contain any model
//  * elements you need to share across your system.
//  */
// export type AppService = {
// 	name: string;
// };
//
// /**
//  * Builds the service the server runs with. `start.ts` calls it
//  * when the server is started. In Phase 2, load saved state from
//  * disk here. Tests build their own AppService to control their state.
//  *
//  * @returns the service handlers will be given
//  */
// export async function startService(): Promise<AppService> {
// 	await Promise.resolve(); // in Phase 2, load saved state here
// 	return { name: "210-project" };
// }
//
