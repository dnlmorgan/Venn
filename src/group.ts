import { err, ok, type Result } from "./result";
import { type Diner, makeDiner } from "./diner";

export type Group = {
    id: string;
    name: string;
    diners: Diner[];
};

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