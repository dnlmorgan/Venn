import { Restaurant, RestaurantCollection } from "../restaurant";
import { err, ok, type Result } from "../result";
import { readJsonFile, writeJsonFile } from "./persistence";
import { Group } from "../group";
import { Diner } from "../diner";

type RestaurantData = {
	id: string;
	name: string;
	cuisines: string[];
	priceLevel: number;
	rating: number;
	dietaryOptions: string[];
};

type DinerData = {
	id: string;
	name: string;
	preferredCuisines: string[];
	maxPriceLevel: number;
	dietaryRestrictions: string[];
};

type GroupData = {
	id: string;
	name: string;
	diners: DinerData[];
};

export type DataReader = (path: string) => Promise<Result<unknown, string>>;
export type DataWriter = (path: string, value: unknown) => Promise<Result<void, string>>;
export type PersistenceAdapter = { read: DataReader; write: DataWriter };

export type AppService = {
	name: string;
	collection: RestaurantCollection;
	groups: Group[];
	filePath: string;
	save: () => Promise<Result<void, string>>;
};

/**
 * Checks whether a value is an array containing only strings.
 *
 * @param value The value to check.
 * @returns True if the value is an array of strings, false otherwise.
 */
function isStringArray(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * Checks whether saved data has the expected diner structure.
 *
 * @param value The value to check.
 * @returns True if the value is a valid DinerData object, false otherwise.
 */
function isDinerData(value: unknown): value is DinerData {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    if (!("id" in value) || typeof value.id !== "string") {
        return false;
    }

    if (!("name" in value) || typeof value.name !== "string") {
        return false;
    }

    if (!("preferredCuisines" in value) || !isStringArray(value.preferredCuisines)) {
        return false;
    }

    if (!("maxPriceLevel" in value) || typeof value.maxPriceLevel !== "number") {
        return false;
    }

    if (!("dietaryRestrictions" in value) || !isStringArray(value.dietaryRestrictions)) {
        return false;
    }

    return true;
}

/**
 * Checks whether saved data has the expected group structure.
 *
 * @param value The value to check.
 * @returns True if the value is a valid GroupData object, false otherwise.
 */
function isGroupData(value: unknown): value is GroupData {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    if (!("id" in value) || typeof value.id !== "string") {
        return false;
    }

    if (!("name" in value) || typeof value.name !== "string") {
        return false;
    }

    if (!("diners" in value) || !Array.isArray(value.diners)) {
        return false;
    }

    return value.diners.every(isDinerData);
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
async function loadCollection(filePath: string, read: DataReader): Promise<Result<RestaurantCollection, string>> {
	const file = await read(filePath);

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
 * Loads dining groups from a JSON file.
 *
 * @param filePath The path to the saved application data.
 * @returns A Result containing the loaded groups or an error message.
 */
async function loadGroups(filePath: string, read: DataReader): Promise<Result<Group[], string>> {
    const file = await read(filePath);

    if (!file.ok) {
        return err(file.error);
    }

    // No file, or an older file without groups, means there are no saved groups.
    if (file.value === undefined) {
        return ok([]);
    }

    if (typeof file.value !== "object" || file.value === null) {
		return err("Saved application data has an invalid format.");
	}

	if (!("groups" in file.value)) {
		return ok([]);
	}

    if (!Array.isArray(file.value.groups)) {
        return err("Saved group data has an invalid format.");
    }

    try {
        const groups: Group[] = [];

        for (const data of file.value.groups) {
            if (!isGroupData(data)) {
                return err("Saved group data has an invalid format.");
            }

            const diners = data.diners.map(
                (diner) =>
                    new Diner(
                        diner.id,
                        diner.name,
                        diner.preferredCuisines,
                        diner.maxPriceLevel,
                        diner.dietaryRestrictions,
                    ),
            );

            groups.push(new Group(data.id, data.name, diners));
        }

        // Check for duplicate group IDs.
        if (new Set(groups.map((group) => group.id)).size !== groups.length) {
            return err("Saved groups contain duplicate IDs.");
        }

        return ok(groups);
    } catch (error) {
        if (error instanceof Error) {
            return err("Could not load saved groups: " + error.message);
        }

        return err("An unknown error occurred while loading groups.");
    }
}

/**
 * Creates an application service with a restaurant collection and save path.
 *
 * @param collection Initial restaurant collection.
 * @param filePath Path to save the application data.
 * @param groups Initial dining groups; defaults to an empty array.
 * @returns The application service.
 */
export function createAppService(
	collection: RestaurantCollection, 
	filePath: string,
	groups: Group[] = [],
	write: DataWriter = writeJsonFile,
): AppService {
	const service: AppService = {
		name: "210-project",
		collection,
		groups,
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

				groups: service.groups.map((group) => ({
					id: group.id,
					name: group.name,
					diners: group.diners.map((diner) => ({
						id: diner.id,
						name: diner.name,
						preferredCuisines: diner.preferredCuisines,
						maxPriceLevel: diner.maxPriceLevel,
						dietaryRestrictions: diner.dietaryRestrictions,
					})),
				})),
			};

			return await write(service.filePath, data);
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
export async function startService(
	filePath = "data/restaurants.json",
	persistence: PersistenceAdapter = { read: readJsonFile, write: writeJsonFile },
): Promise<AppService> {
    const loaded = await loadCollection(filePath, persistence.read);

    if (!loaded.ok) {
        console.warn("Could not load saved restaurants. Starting with an empty collection. Error:", loaded.error);

		return createAppService(new RestaurantCollection([]), filePath, [], persistence.write);
    }

	const loadedGroups = await loadGroups(filePath, persistence.read);

    if (!loadedGroups.ok) {
        console.warn("Could not load saved groups. Starting with an empty group list. Error:", loadedGroups.error);

		return createAppService(loaded.value, filePath, [], persistence.write);
    }

	return createAppService(loaded.value, filePath, loadedGroups.value, persistence.write);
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
