import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { Restaurant, RestaurantCollection } from "../src/restaurant";
import { createAppService, startService } from "../src/server/service";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";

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

		await expect(startService(filePath)).rejects.toThrow();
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

		await expect(startService(filePath)).rejects.toThrow();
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
});
