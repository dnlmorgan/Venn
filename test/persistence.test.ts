import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Restaurant, RestaurantCollection } from "../src/restaurant";
import { createAppService, startService } from "../src/server/service";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { readJsonFile, writeJsonFile } from "../src/server/persistence";
import { Group } from "../src/group";
import { Diner } from "../src/diner";

describe("persistence", () => {
	let testDirectory: string;

	afterEach(async () => {
		if (testDirectory) {
			await rm(testDirectory, { recursive: true, force: true });
		}
	});

	it("starts with an empty collection when the data file does not exist", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		const service = await startService(filePath);

		expect(service.collection.restaurants).to.deep.equal([]);
	});

	it("saves the restaurant collection to a JSON file", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		const restaurant = new Restaurant("r1", "Sushi Place", ["Japanese"], 2, 4.5, ["Vegetarian"]);

		const collection = new RestaurantCollection([restaurant]);
		const service = createAppService(collection, filePath);

		const result = await service.save();

		expect(result.ok).to.equal(true);

		const savedData = JSON.parse(await readFile(filePath, "utf-8"));

		expect(savedData).to.deep.equal({
			restaurants: [
				{
					id: "r1",
					name: "Sushi Place",
					cuisines: ["Japanese"],
					priceLevel: 2,
					rating: 4.5,
					dietaryOptions: ["Vegetarian"],
				},
			],
			groups: [],
		});
	});

	it("loads restaurants from a JSON file when the service starts", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		const restaurant = new Restaurant("r1", "Sushi Place", ["Japanese"], 2, 4.5, ["Vegetarian"]);

		const originalService = createAppService(new RestaurantCollection([restaurant]), filePath);

		const saveResult = await originalService.save();
		expect(saveResult.ok).to.equal(true);

		// Start a completely new service using the same file.
		const newService = await startService(filePath);

		const loadedRestaurants = newService.collection.restaurants;

		expect(loadedRestaurants).to.have.lengthOf(1);
		expect(loadedRestaurants[0]).to.be.instanceOf(Restaurant);
		expect(loadedRestaurants[0].id).to.equal("r1");
		expect(loadedRestaurants[0].name).to.equal("Sushi Place");
		expect(loadedRestaurants[0].cuisines).to.deep.equal(["Japanese"]);
		expect(loadedRestaurants[0].priceLevel).to.equal(2);
		expect(loadedRestaurants[0].rating).to.equal(4.5);
		expect(loadedRestaurants[0].dietaryOptions).to.deep.equal(["Vegetarian"]);
	});

	it("rejects a file containing invalid JSON", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		await writeFile(filePath, "{not valid json");

		const service = await startService(filePath);

		expect(service.collection.restaurants).to.deep.equal([]);
	});

	it("rejects restaurant data that violates model rules", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		await writeFile(
			filePath,
			JSON.stringify({
				restaurants: [
					{
						id: "r1",
						name: "Sushi Place",
						cuisines: ["Japanese"],
						priceLevel: 10,
						rating: 4.5,
						dietaryOptions: ["Vegetarian"],
					},
				],
			}),
		);

		const service = await startService(filePath);

		expect(service.collection.restaurants).to.deep.equal([]);
	});
    
    it("persists a restaurant added through the API after a service restart", async () => {
        testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
        const filePath = join(testDirectory, "restaurants.json");

        // Start the original service.
        const originalService = await startService(filePath);

        const restaurant = {
            id: "r1",
            name: "Sushi Place",
            cuisines: ["Japanese"],
            priceLevel: 2,
            rating: 4.5,
            dietaryOptions: ["Vegetarian"],
        };

        // Add the restaurant through the API.
        const response = await dispatch(
            routes,
            originalService,
            "POST",
            "/restaurants",
            restaurant,
        );

        expect(response.status).to.equal(201);

        // Simulate a server restart by starting a fresh service.
        const restartedService = await startService(filePath);

        // Check that the restaurant was restored.
        expect(restartedService.collection.restaurants).to.have.lengthOf(1);
        expect(restartedService.collection.restaurants[0].id).to.equal("r1");
        expect(restartedService.collection.restaurants[0].name).to.equal("Sushi Place");
    });

	it("persists a dining group added through the API after a service restart", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		const originalService = await startService(filePath);

		const group = {
			id: "g1",
			name: "Friday Dinner",
			diners: [
				{
					id: "d1",
					name: "Alex",
					preferredCuisines: ["Japanese", "Korean"],
					maxPriceLevel: 3,
					dietaryRestrictions: ["Vegetarian"],
				},
				{
					id: "d2",
					name: "Sam",
					preferredCuisines: ["Italian"],
					maxPriceLevel: 2,
					dietaryRestrictions: [],
				},
			],
		};

		// Create the group through the API.
		const response = await dispatch(
			routes,
			originalService,
			"POST",
			"/groups",
			group,
		);

		expect(response.status).to.equal(201);

		// Simulate a server restart.
		const restartedService = await startService(filePath);

		// Verify that the group was restored.
		expect(restartedService.groups).to.have.lengthOf(1);

		const loadedGroup = restartedService.groups[0];

		expect(loadedGroup).to.be.instanceOf(Group);
		expect(loadedGroup.id).to.equal("g1");
		expect(loadedGroup.name).to.equal("Friday Dinner");

		// Verify that both diners and their preferences were restored.
		expect(loadedGroup.diners).to.have.lengthOf(2);

		const alex = loadedGroup.diners[0];

		expect(alex).to.be.instanceOf(Diner);
		expect(alex.id).to.equal("d1");
		expect(alex.name).to.equal("Alex");
		expect(alex.preferredCuisines).to.deep.equal(["Japanese", "Korean"]);
		expect(alex.maxPriceLevel).to.equal(3);
		expect(alex.dietaryRestrictions).to.deep.equal(["Vegetarian"]);

		const sam = loadedGroup.diners[1];

		expect(sam).to.be.instanceOf(Diner);
		expect(sam.id).to.equal("d2");
		expect(sam.name).to.equal("Sam");
		expect(sam.preferredCuisines).to.deep.equal(["Italian"]);
		expect(sam.maxPriceLevel).to.equal(2);
		expect(sam.dietaryRestrictions).to.deep.equal([]);
	});

	it("persists updated diner preferences through the API after a service restart", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));
		const filePath = join(testDirectory, "restaurants.json");

		const originalService = await startService(filePath);

		// First, create a group with one diner.
		const group = {
			id: "g1",
			name: "Friday Dinner",
			diners: [
				{
					id: "d1",
					name: "Alex",
					preferredCuisines: ["Japanese"],
					maxPriceLevel: 2,
					dietaryRestrictions: [],
				},
			],
		};

		const createResponse = await dispatch(
			routes,
			originalService,
			"POST",
			"/groups",
			group,
		);

		expect(createResponse.status).to.equal(201);

		// Update the diner's preferences through the API.
		const updateResponse = await dispatch(
			routes,
			originalService,
			"PUT",
			"/groups/g1/diners/d1/preferences",
			{
				preferredCuisines: ["Korean", "Chinese"],
				maxPriceLevel: 4,
				dietaryRestrictions: ["Vegetarian", "Gluten-Free"],
			},
		);

		expect(updateResponse.status).to.equal(200);

		// Simulate a server restart.
		const restartedService = await startService(filePath);

		// Verify that the updated preferences were saved.
		expect(restartedService.groups).to.have.lengthOf(1);

		const updatedDiner = restartedService.groups[0].diners[0];

		expect(updatedDiner).to.be.instanceOf(Diner);
		expect(updatedDiner.id).to.equal("d1");
		expect(updatedDiner.preferredCuisines).to.deep.equal(["Korean", "Chinese"]);
		expect(updatedDiner.maxPriceLevel).to.equal(4);
		expect(updatedDiner.dietaryRestrictions).to.deep.equal([
			"Vegetarian",
			"Gluten-Free",
		]);
	});

	it("returns an error when the file cannot be read", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));

		const result = await readJsonFile(testDirectory);

		expect(result.ok).to.equal(false);
	});

	it("returns an error when the file cannot be written", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));

		const blockerPath = join(testDirectory, "blocker");
		await writeFile(blockerPath, "not a directory");

		const result = await writeJsonFile(
			join(blockerPath, "restaurants.json"),
			{ restaurants: [] },
		);

		expect(result.ok).to.equal(false);
	});

	it("returns an error when saving the collection fails", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));

		const blockerPath = join(testDirectory, "blocker");
		await writeFile(blockerPath, "not a directory");

		const service = createAppService(
			new RestaurantCollection([]),
			join(blockerPath, "restaurants.json"),
		);

		const result = await service.save();

		expect(result.ok).to.equal(false);
	});

	it("starts with an empty collection when saved data has an invalid structure", async () => {
		testDirectory = await mkdtemp(join(tmpdir(), "venn-test-"));

		const filePath = join(testDirectory, "restaurants.json");

		await writeFile(
			filePath,
			JSON.stringify({ items: [] }),
		);

		const service = await startService(filePath);

		expect(service.collection.restaurants).to.deep.equal([]);
	});
});
