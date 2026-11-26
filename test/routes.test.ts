import { describe, expect, test } from "vitest";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { createAppService } from "../src/server/service";
import { Restaurant, RestaurantCollection } from "../src/restaurant";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

function makeService() {
    return createAppService(new RestaurantCollection([]), "test-restaurants.json");
}

const validRestaurant = {
    id: "r1",
    name: "Sushi Place",
    cuisines: ["Japanese"],
    priceLevel: 2,
    rating: 4.5,
    dietaryOptions: ["Vegetarian"],
};

describe("POST /restaurants", () => {
    test("adds a valid restaurant", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            validRestaurant,
        );

        expect(response.status).to.equal(201);
        expect(response.body).to.deep.equal(validRestaurant);
        expect(service.collection.restaurants).to.have.length(1);
    });

    test("rejects a restaurant with invalid data", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            { ...validRestaurant, priceLevel: 10 },
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.collection.restaurants).to.have.length(0);
    });

    test("rejects a restaurant with a duplicate ID", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/restaurants", validRestaurant);

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            { ...validRestaurant, name: "Another Sushi Place" },
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.collection.restaurants).to.have.length(1);
    });

    test("rejects a restaurant with a duplicate ID", async () => {
        const service = makeService();

        await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            validRestaurant,
        );

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            validRestaurant,
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error");
        expect(service.collection.restaurants).to.have.length(1);
    });
});

describe("GET /restaurants", () => {
    test("returns the restaurants in the collection", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/restaurants", validRestaurant);

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/restaurants",
            undefined,
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([validRestaurant]);
    });

    test("returns an empty array when the collection is empty", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/restaurants",
            undefined,
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([]);
    });
});


const validGroup = {
    id: "g1",
    name: "Dinner Group",
    diners: [
        {
            id: "d1",
            name: "Alice",
            preferredCuisines: ["Japanese"],
            maxPriceLevel: 3,
            dietaryRestrictions: ["Vegetarian"],
        },
        {
            id: "d2",
            name: "Bob",
            preferredCuisines: ["Italian"],
            maxPriceLevel: 2,
            dietaryRestrictions: [],
        },
    ],
};

describe("POST /groups", () => {
    test("creates a valid dining group", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            validGroup,
        );

        expect(response.status).to.equal(201);
        expect(response.body).to.deep.equal(validGroup);
        expect(service.groups).to.have.length(1);
    });

    test("rejects a group with no diners", async () => {
        const service = makeService();

        const emptyGroup = {
            id: "g2",
            name: "Empty Group",
            diners: [],
        };

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            emptyGroup,
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.groups).to.have.length(0);
    });

    test("rejects invalid diner preferences", async () => {
        const service = makeService();

        const invalidGroup = {
            id: "g2",
            name: "Invalid Group",
            diners: [
                {
                    id: "d1",
                    name: "Alice",
                    preferredCuisines: ["Japanese"],
                    maxPriceLevel: 10,
                    dietaryRestrictions: [],
                },
            ],
        };

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            invalidGroup,
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.groups).to.have.length(0);
    });

    test("rejects duplicate group IDs", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/groups", validGroup);

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            validGroup,
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
        expect(service.groups).to.have.length(1);
    });
});


describe("GET /groups/:groupId", () => {
    test("returns an existing group", async () => {
        const service = makeService();

        await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            validGroup,
        );

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/groups/g1",
            undefined,
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal(validGroup);
    });

    test("returns 404 when group does not exist", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/groups/missing",
            undefined,
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
});

describe("GET /groups", () => {
    test("returns all existing groups", async () => {
        const service = makeService();

        const group1 = {
            id: "group-1",
            name: "Friday Dinner",
            diners: [
                {
                    id: "diner-1",
                    name: "Alex",
                    preferredCuisines: ["Japanese"],
                    maxPriceLevel: 2,
                    dietaryRestrictions: [],
                },
            ],
        };

        const group2 = {
            id: "group-2",
            name: "Saturday Lunch",
            diners: [
                {
                    id: "diner-2",
                    name: "Sam",
                    preferredCuisines: ["Italian"],
                    maxPriceLevel: 3,
                    dietaryRestrictions: ["Vegetarian"],
                },
            ],
        };

        const create1 = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            group1,
        );

        const create2 = await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            group2,
        );

        expect(create1.status).to.equal(201);
        expect(create2.status).to.equal(201);

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/groups",
            undefined,
        );

        expect(response.status).to.equal(200);

        const groups = response.body as typeof group1[];

        expect(groups).to.have.length(2);
        expect(groups[0].id).to.equal("group-1");
        expect(groups[1].id).to.equal("group-2");
    });

    test("returns an empty array when no groups exist", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/groups",
            undefined,
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([]);
    });
});

describe("DELETE /restaurants/:restaurantId", () => {
    test("removes an existing restaurant", async () => {
        const service = makeService();

        // First, add a restaurant.
        await dispatch(
            routes,
            service,
            "POST",
            "/restaurants",
            validRestaurant,
        );

        // Then delete it.
        const response = await dispatch(
            routes,
            service,
            "DELETE",
            "/restaurants/r1",
            undefined,
        );

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({
            message: "Restaurant removed successfully.",
        });
        expect(service.collection.restaurants).to.have.length(0);
    });

    test("returns 404 when restaurant does not exist", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "DELETE",
            "/restaurants/missing",
            undefined,
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });

    test("returns 400 when restaurant ID is empty", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "DELETE",
            "/restaurants/%20",
            undefined,
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
});



describe("PUT /groups/:groupId/diners/:dinerId/preferences", () => {
    test("updates a diner's preferences", async () => {
        const service = makeService();

        // Create the group first.
        await dispatch(
            routes,
            service,
            "POST",
            "/groups",
            validGroup,
        );

        // Update Alice's preferences.
        const response = await dispatch(
            routes,
            service,
            "PUT",
            "/groups/g1/diners/d1/preferences",
            {
                preferredCuisines: ["Chinese"],
                maxPriceLevel: 2,
                dietaryRestrictions: [],
            },
        );

        const body = response.body as typeof validGroup;

        expect(response.status).to.equal(200);
        expect(body.diners[0].preferredCuisines).to.deep.equal(["Chinese"]);
        expect(body.diners[0].maxPriceLevel).to.equal(2);
        expect(body.diners[1].preferredCuisines).to.deep.equal(["Italian"]);
    });

    test("persists updated preferences when retrieving the group", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/groups", validGroup);

        await dispatch(
            routes,
            service,
            "PUT",
            "/groups/g1/diners/d1/preferences",
            {
                preferredCuisines: ["Chinese"],
                maxPriceLevel: 2,
                dietaryRestrictions: [],
            },
        );

        const response = await dispatch(
            routes,
            service,
            "GET",
            "/groups/g1",
            undefined,
        );

        expect(response.status).to.equal(200);

        const body = response.body as typeof validGroup;

        expect(body.diners[0].preferredCuisines).to.deep.equal(["Chinese"]);
        expect(body.diners[0].maxPriceLevel).to.equal(2);
        expect(body.diners[0].dietaryRestrictions).to.deep.equal([]);
    });

    test("rejects preferences for a diner not in the group", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/groups", validGroup);

        const response = await dispatch(
            routes,
            service,
            "PUT",
            "/groups/g1/diners/d99/preferences",
            {
                preferredCuisines: ["Chinese"],
                maxPriceLevel: 2,
                dietaryRestrictions: [],
            },
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });

    test("rejects updates for a group that does not exist", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "PUT",
            "/groups/missing/diners/d1/preferences",
            {
                preferredCuisines: ["Chinese"],
                maxPriceLevel: 2,
                dietaryRestrictions: [],
            },
        );

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });

    test("rejects invalid diner preferences", async () => {
        const service = makeService();

        await dispatch(routes, service, "POST", "/groups", validGroup);

        const response = await dispatch(
            routes,
            service,
            "PUT",
            "/groups/g1/diners/d1/preferences",
            {
                preferredCuisines: ["Chinese"],
                maxPriceLevel: -1,
                dietaryRestrictions: [],
            },
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
});


describe("POST /matches", () => {
    test("returns restaurants ranked by compatibility", async () => {
        const service = makeService();

        const fusionRestaurant = new Restaurant(
            "r1",
            "Fusion Place",
            ["Japanese", "Italian"],
            2,
            4.5,
            ["Vegetarian"],
        );

        const japaneseRestaurant = new Restaurant(
            "r2",
            "Japanese Place",
            ["Japanese"],
            2,
            4.2,
            ["Vegetarian"],
        );

        service.collection.addRestaurant(fusionRestaurant);
        service.collection.addRestaurant(japaneseRestaurant);

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/matches",
            { group: validGroup },
        );

        const body = response.body as {
            restaurant: {
                id: string;
                name: string;
            };
            score: number;
        }[];

        expect(response.status).to.equal(200);
        expect(body).to.have.length(2);

        // Fusion Place matches both diners, so it should rank first.
        expect(body[0].restaurant.name).to.equal("Fusion Place");
        expect(body[0].score).to.equal(1);

        // Japanese Place only matches Alice.
        expect(body[1].restaurant.name).to.equal("Japanese Place");
        expect(body[1].score).to.equal(0.5);
    });

    test("rejects an empty group", async () => {
        const service = makeService();

        const emptyGroup = {
            id: "g2",
            name: "Empty Group",
            diners: [],
        };

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/matches",
            { group: emptyGroup },
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error");
    });

    test("rejects invalid group data", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "POST",
            "/matches",
            {
                group: {
                    id: "g1",
                    name: "Invalid Group",
                    diners: [
                        {
                            id: "d1",
                            name: "Alice",
                            preferredCuisines: "Japanese",
                            maxPriceLevel: 3,
                            dietaryRestrictions: [],
                        },
                    ],
                },
            },
        );

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error");
    });

    test("rejects a group ID that does not match the request URL", async () => {
        const service = makeService();

        const response = await dispatch(
            routes,
            service,
            "PUT",
            "/groups/g99/diners/d1/preferences",
            {
                group: validGroup,
                preferredCuisines: ["Chinese"],
                maxPriceLevel: 2,
                dietaryRestrictions: [],
            },
        );

        expect(response.status).to.equal(404);
    });

    test("returns an error when saving a new restaurant fails", async () => {
        const directory = await mkdtemp(join(tmpdir(), "venn-test-"));

        try {
            const blockerPath = join(directory, "blocker");
            await writeFile(blockerPath, "not a directory");

            const service = createAppService(
                new RestaurantCollection([]),
                join(blockerPath, "restaurants.json"),
            );

            const response = await dispatch(
                routes,
                service,
                "POST",
                "/restaurants",
                validRestaurant,
            );

            expect(response.status).to.equal(500);
            expect(response.body).to.have.property("error");
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });
});
