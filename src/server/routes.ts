import { type HttpRequest, type HttpResponse, type Route, respond, fail } from "./framework/router";
import type { AppService } from "./service";
import { Restaurant } from "../restaurant";
import { Diner } from "../diner";
import { Group } from "../group";
import { findMatches } from "../matching";

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "POST", pattern: "/restaurants", handler: addRestaurant },
	{ method: "GET", pattern: "/restaurants", handler: getRestaurants },
	{ method: "PUT", pattern: "/groups/:groupId/diners/:dinerId/preferences", handler: updatePreferences },
	{ method: "POST", pattern: "/matches", handler: getMatches },
];

/**
 * An example handler: GET /health reports the service name. Replace it with
 * your own handlers. A handler checks the request, calls the model in
 * `service`, and returns a response.
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}

/**
 * Handles POST /restaurants by validating and adding a restaurant.
 *
 * The new restaurant is saved to disk after being added to the collection.
 *
 * @param request Incoming request containing restaurant data.
 * @param service Application service containing the restaurant collection.
 * @returns A 201 response with the new restaurant, or an error response
 * if the request is invalid, the restaurant already exists, or saving fails.
 */
async function addRestaurant(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body = request.body;
	
	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Request body must be an object.");
	}

	const data = body as Record<string, unknown>;

	if (
		typeof data.id !== "string" ||
		typeof data.name !== "string" ||
		!Array.isArray(data.cuisines) ||
		!data.cuisines.every((cuisine) => typeof cuisine === "string") ||
		typeof data.priceLevel !== "number" ||
		typeof data.rating !== "number" ||
		!Array.isArray(data.dietaryOptions) ||
		!data.dietaryOptions.every((option) => typeof option === "string")
	) {
		return fail(400, "Invalid restaurant data.");
	}
	
	let restaurant: Restaurant;

	try {
		restaurant = new Restaurant(
			data.id,
			data.name,
			data.cuisines,
			data.priceLevel,
			data.rating,
			data.dietaryOptions,
		);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(400, "Invalid restaurant data.");
	}

	const result = service.collection.addRestaurant(restaurant);

	if (!result.ok) {
		return fail(400, result.error);
	}

	const saved = await service.save();

	if (!saved.ok) {
		return fail(500, saved.error);
	}

	return respond(201, {
		id: restaurant.id,
		name: restaurant.name,
		cuisines: restaurant.cuisines,
		priceLevel: restaurant.priceLevel,
		rating: restaurant.rating,
		dietaryOptions: restaurant.dietaryOptions,
	});
}

/**
 * Handles GET /restaurants by returning all restaurants in the collection.
 *
 * @param _request Incoming HTTP request.
 * @param service Application service containing the restaurant collection.
 * @returns A 200 response containing the restaurant list.
 */
function getRestaurants(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, service.collection.restaurants.map((restaurant) => ({
		id: restaurant.id,
		name: restaurant.name,
		cuisines: restaurant.cuisines,
		priceLevel: restaurant.priceLevel,
		rating: restaurant.rating,
		dietaryOptions: restaurant.dietaryOptions,
	})));
}

/**
 * Handles PUT /groups/:groupId/diners/:dinerId/preferences.
 *
 * Reconstructs the group from the request body, updates the specified diner's
 * preferences, and returns the updated group. Groups are not persisted by
 * the application service.
 *
 * @param request Incoming request containing the group and new preferences.
 * @param service Application service.
 * @returns A 200 response with the updated group, a 400 response for invalid
 * data or preferences, or a 404 response if the group or diner is not found.
 */
function updatePreferences(request: HttpRequest, service: AppService): HttpResponse {
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Request body must be an object.");
	}

	const data = body as Record<string, unknown>;

	// Check that the new preferences have the correct types.
	if (
		!Array.isArray(data.preferredCuisines) ||
		!data.preferredCuisines.every((cuisine) => typeof cuisine === "string") ||
		typeof data.maxPriceLevel !== "number" ||
		!Array.isArray(data.dietaryRestrictions) ||
		!data.dietaryRestrictions.every((restriction) => typeof restriction === "string")
	) {
		return fail(400, "Invalid diner preferences.");
	}

	let group: Group;

	try {
		group = parseGroup(data.group);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(400, "Invalid group data.");
	}

	if (group.id !== request.params.groupId) {
		return fail(404, "Group not found.");
	}

	const result = group.updateDinerPreferences(
		request.params.dinerId,
		data.preferredCuisines,
		data.maxPriceLevel,
		data.dietaryRestrictions,
	);

	if (!result.ok) {
		if (result.error === "Diner not found in the group.") {
			return fail(404, result.error);
		}
		return fail(400, result.error);
	}

	return respond(200, {
		id: result.value.id,
		name: result.value.name,
		diners: result.value.diners.map((diner) => ({
			id: diner.id,
			name: diner.name,
			preferredCuisines: diner.preferredCuisines,
			maxPriceLevel: diner.maxPriceLevel,
			dietaryRestrictions: diner.dietaryRestrictions,
		})),
	});
}

/**
 * Handles POST /matches by finding restaurants compatible with a group.
 *
 * @param request Incoming request containing the group.
 * @param service Application service containing the restaurant collection.
 * @returns A 200 response containing ranked restaurant matches, or a 400
 * response if the request or group is invalid.
 */
function getMatches(request: HttpRequest, service: AppService): HttpResponse {
	const body = request.body;

	if (typeof body !== "object" || body === null || Array.isArray(body)) {
		return fail(400, "Request body must be an object.");
	}

	const data = body as Record<string, unknown>;

	let group: Group;

	try {
		group = parseGroup(data.group);
	} catch (error) {
		if (error instanceof Error) {
			return fail(400, error.message);
		}
		return fail(400, "Invalid group data.");
	}

	const result = findMatches(group, service.collection);

	if (!result.ok) {
		return fail(400, result.error);
	}

	return respond(
		200,
		result.value.map((match) => ({
			restaurant: {
				id: match.restaurant.id,
				name: match.restaurant.name,
				cuisines: match.restaurant.cuisines,
				priceLevel: match.restaurant.priceLevel,
				rating: match.restaurant.rating,
				dietaryOptions: match.restaurant.dietaryOptions,
			},
			score: match.score,
		})),
	)
}

/**
 * Validates and reconstructs a Group from untrusted request data.
 *
 * Each diner is also validated and reconstructed as a Diner instance.
 *
 * @param value Unknown value expected to contain group and diner data.
 * @returns A validated Group instance.
 * @throws Error if the group or any diner has invalid data.
 */
function parseGroup(value: unknown): Group {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		throw new Error("Invalid group data.");
	}

	const data = value as Record<string, unknown>;

	if (!Array.isArray(data.diners) || typeof data.id !== "string" || typeof data.name !== "string") {
		throw new Error("Invalid group data.");
	}

	const diners: Diner[] = data.diners.map((dinerData) => {
		if (typeof dinerData !== "object" || dinerData === null || Array.isArray(dinerData)) {
			throw new Error("Invalid diner data.");
		}

		const diner = dinerData as Record<string, unknown>;

		if (
			typeof diner.id !== "string" ||
			typeof diner.name !== "string" ||
			!Array.isArray(diner.preferredCuisines) ||
			!diner.preferredCuisines.every((cuisine) => typeof cuisine === "string") ||
			typeof diner.maxPriceLevel !== "number" ||
			!Array.isArray(diner.dietaryRestrictions) ||
			!diner.dietaryRestrictions.every((restriction) => typeof restriction === "string")
		) {
			throw new Error("Invalid diner data.");
		}

		return new Diner(
			diner.id,
			diner.name,
			diner.preferredCuisines,
			diner.maxPriceLevel,
			diner.dietaryRestrictions,
		);
	});

	return new Group(data.id, data.name, diners);
}