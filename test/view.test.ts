
import { describe, expect, test } from "vitest";
import {
    renderRestaurants,
    renderGroups,
    renderGroupDetails,
    renderMatching,
    renderMatches,
} from "../src/view/view";
import type { RestaurantData, GroupData, MatchData } from "../src/client/api";

const restaurant: RestaurantData = {
    id: "r1",
    name: "Sushi House",
    cuisines: ["Japanese"],
    priceLevel: 2,
    rating: 4.5,
    dietaryOptions: ["Vegetarian"],
};

const group: GroupData = {
    id: "g1",
    name: "Friday Dinner",
    diners: [
        {
            id: "d1",
            name: "Alex",
            preferredCuisines: ["Japanese"],
            maxPriceLevel: 2,
            dietaryRestrictions: ["Vegetarian"],
        },
    ],
};

const matches: MatchData[] = [
    {
        restaurant,
        score: 0.9,
    },
];


describe("renderRestaurants", () => {
    test("displays restaurant information", () => {
        const html = renderRestaurants([restaurant]);

        expect(html).toContain("Sushi House");
        expect(html).toContain("Japanese");
        expect(html).toContain("Price level: 2/4");
        expect(html).toContain("Rating: 4.5/5");
        expect(html).toContain("Vegetarian");
        expect(html).toContain('data-action="remove-restaurant"');
    });

    test("displays an empty message when there are no restaurants", () => {
        const html = renderRestaurants([]);

        expect(html).toContain("No restaurants yet");
    });

    test("escapes HTML in restaurant names", () => {
        const maliciousRestaurant = {
            ...restaurant,
            name: "<script>alert('test')</script>",
        };

        const html = renderRestaurants([maliciousRestaurant]);

        expect(html).not.toContain("<script>");
        expect(html).toContain("&lt;script&gt;");
    });
});


describe("renderGroups", () => {
    test("displays existing groups", () => {
        const html = renderGroups([group]);

        expect(html).toContain("Friday Dinner");
        expect(html).toContain("1 diner(s)");
        expect(html).toContain('data-action="view-group"');
    });

    test("displays an empty message when there are no groups", () => {
        const html = renderGroups([]);

        expect(html).toContain("No dining groups yet");
    });

    test("displays the group creation form", () => {
        const html = renderGroups([]);

        expect(html).toContain('data-form="create-group"');
        expect(html).toContain('name="groupName"');
        expect(html).toContain('name="dinerName"');
        expect(html).toContain('data-action="add-diner"');
    });
});


describe("renderGroupDetails", () => {
    test("displays group and diner information", () => {
        const html = renderGroupDetails(group);

        expect(html).toContain("Friday Dinner");
        expect(html).toContain("Alex");
        expect(html).toContain("Japanese");
        expect(html).toContain("Vegetarian");
        expect(html).toContain('data-form="update-diner-preferences"');
    });

    test("includes the back button", () => {
        const html = renderGroupDetails(group);

        expect(html).toContain('data-action="back-to-groups"');
    });
});


describe("renderMatching", () => {
    test("displays available dining groups", () => {
        const html = renderMatching([group]);

        expect(html).toContain("Find a Match");
        expect(html).toContain("Friday Dinner");
        expect(html).toContain('data-form="find-matches"');
    });

    test("displays an empty message when no groups exist", () => {
        const html = renderMatching([]);

        expect(html).toContain("No dining groups available");
        expect(html).not.toContain('data-form="find-matches"');
    });
});

describe("renderMatches", () => {
    test("displays restaurant matching results", () => {
        const html = renderMatches(matches);

        expect(html).toContain("Sushi House");
        expect(html).toContain("90.0%");
        expect(html).toContain("Japanese");
        expect(html).toContain("<span>Price level</span>");
        expect(html).toContain("<strong>2/4</strong>");
        expect(html).toContain('data-action="back-to-matching"');
    });

    test("displays an empty message when there are no matches", () => {
        const html = renderMatches([]);

        expect(html).toContain("No compatible restaurants found");
    });
});