import { err, ok, type Result } from "./result";
import { type Diner, makeDiner } from "./diner";

export type Group = {
    id: string;
    name: string;
    diners: Diner[];
};

/**
 * Creates a group with a unique ID for each diner.
 * 
 * @param id Unique group identifier.
 * @param name Group name.
 * @param diners Diners to include in the group.
 * @returns The group, or an error message if the group details are invalid.
 */
export function makeGroup(
    id: string,
    name: string,
    diners: Diner[],
): Result<Group, string> {
    if (id.trim() === "") {
        return err("Group ID cannot be empty.");
    }

    if (name.trim() === "") {
        return err("Group name cannot be empty.");
    }

    if (new Set(diners.map((diner) => diner.id)).size !== diners.length) {
        return err("Group cannot have duplicate diners.");
    }

    return ok({
        id,
        name,
        diners: [...diners],
    });
}

/**
 * Replaces one member's preferences while leaving the original group unchanged.
 * 
 * @param group Group containing the diner.
 * @param dinerId ID of the diner whose preferences should be updated.
 * @param preferredCuisines Cuisines preferred by the diner.
 * @param maxPriceLevel Maximum acceptable price level, from 1 to 4.
 * @param dietaryRestrictions Dietary requirements that restaurants must satisfy.
 * @returns The updated group, or an error message if the diner is absent or the preferences are invalid.
 */
export function updateDinerPreferences(
    group: Group,
    dinerId: string,
    preferredCuisines: string[],
    maxPriceLevel: number,
    dietaryRestrictions: string[],
): Result<Group, string> {
    const dinerIndex = group.diners.findIndex((diner) => diner.id === dinerId);

    if (dinerIndex === -1) {
        return err("Diner not found in the group.");
    }

    const updatedDiner = makeDiner(
        dinerId,
        group.diners[dinerIndex].name,
        preferredCuisines,
        maxPriceLevel,
        dietaryRestrictions,
    );

    if (!updatedDiner.ok) {
        return err(updatedDiner.error);
    }

    const updatedDiners = [...group.diners];
    updatedDiners[dinerIndex] = updatedDiner.value;

    return ok({
        id: group.id,
        name: group.name,
        diners: updatedDiners,
    });
}