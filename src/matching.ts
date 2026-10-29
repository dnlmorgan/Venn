import { err, ok, type Result } from "./result";
import type { Group } from "./group";
import type { Restaurant, RestaurantCollection } from "./restaurant";

export type RestaurantMatch = {
    restaurant: Restaurant;
    score: number;
};

/**
 * Finds restaurants satisfying every diner's budget and dietary requirements,
 * then ranks them by the proportion of diners whose preferred cuisines they offer.
 * 
 * @param group Group whose preferences are used to evaluate restaurants.
 * @param collection Collection of restaurants to evaluate.
 * @returns Matches ordered by descending compatibility score, or an error for an empty group.
 */
export function findMatches(
    group: Group,
    collection: RestaurantCollection,
): Result<RestaurantMatch[], string> {
    if (group.diners.length === 0) {
        return err("Cannot find matches for an empty group.");
    }

    const matches: RestaurantMatch[] = [];

    for (const restaurant of collection.restaurants) {
        // A restaurant must satisfy every diner's hard constraints
        const satisfiesConstraints = group.diners.every((diner) => {
            const withinBudget = diner.maxPriceLevel >= restaurant.priceLevel;
            const satisfiesDietaryRestrictions = diner.dietaryRestrictions.every((restriction) =>
                restaurant.dietaryOptions.includes(restriction),
            );
            return withinBudget && satisfiesDietaryRestrictions;
        });

        if (!satisfiesConstraints) {
            continue;
        }
    

    // Count how many diners have at least one preferred cuisine that the restaurant offers
    const matchingDiners = group.diners.filter((diner) =>
        diner.preferredCuisines.some((cuisine) => restaurant.cuisines.includes(cuisine)),
    ).length;

    const score = matchingDiners / group.diners.length;

    matches.push({ restaurant, score });
}

// Highest compatibility score first
matches.sort((a, b) => b.score - a.score);

return ok(matches);

}