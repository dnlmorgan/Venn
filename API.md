# Venn API

### GET /health

Checks whether the service is running.

* Parameters: None.
* Success: `200` with `{ ok: boolean, service: string }`.
* Errors: None.

### POST /restaurants

Adds a restaurant to the collection.

* Parameters: None.
* Body: `{ id: string, name: string, cuisines: string[], priceLevel: number, rating: number, dietaryOptions: string[] }`.
  * `priceLevel` must be between 1 and 4.
  * `rating` must be between 0 and 5.
* Success: `201` with `{ id: string, name: string, cuisines: string[], priceLevel: number, rating: number, dietaryOptions: string[] }`.
* Errors:
  * `400` `{ error: string }` when the body has the wrong shape, restaurant data is invalid, or a restaurant with the same ID already exists.
  * `500` `{ error: string }` when saving the restaurant collection fails.

### GET /restaurants

Returns all restaurants in the collection.

* Parameters: None.
* Success: `200` with an array of restaurant objects: `{ id: string, name: string, cuisines: string[], priceLevel: number, rating: number, dietaryOptions: string[] }[]`. Returns an empty array if the collection is empty.
* Errors: None.

### DELETE /restaurants/:restaurantId

Removes a restaurant from the collection by its ID.

* Parameters:
  * `restaurantId` (path), the identifier of the restaurant to remove.
* Body: None.
* Success: `200` with `{ message: string }` confirming that the restaurant was removed.
* Errors:
  * `400` `{ error: string }` when the restaurant ID is empty.
  * `404` `{ error: string }` when the restaurant does not exist.
  * `500` `{ error: string }` when saving the updated restaurant collection fails.

### POST /groups

Creates a dining group containing one or more diners.

* Parameters: None.
* Body: `{ id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] }`.
  * The group ID and name must not be empty.
  * The group must contain at least one diner.
  * Diner IDs must be unique within the group.
  * `maxPriceLevel` must be between 1 and 4.
* Success: `201` with the created group: `{ id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] }`.
* Errors:
  * `400` `{ error: string }` when the body has the wrong shape, group or diner data is invalid, the group has no diners, or a group with the same ID already exists.
  * `500` `{ error: string }` when saving the group fails.

### GET /groups

Returns all stored dining groups, including their diners and preferences.

* Parameters: None.
* Success: `200` with an array of group objects: `{ id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] }[]`. Returns an empty array if there are no groups.
* Errors: None.

### GET /groups/:groupId

Returns a dining group by its ID, including all diners and their preferences.

* Parameters:
  * `groupId` (path), the identifier of the group to retrieve.
* Body: None.
* Success: `200` with the group: `{ id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] }`.
* Errors:
  * `404` `{ error: string }` when the group does not exist.

### PUT /groups/:groupId/diners/:dinerId/preferences

Updates a diner's preferences within a stored group.

* Parameters:
  * `groupId` (path), the group's identifier.
  * `dinerId` (path), the identifier of the diner whose preferences are being updated.
* Body:
  `{ preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }`.
  * `preferredCuisines` is the diner's updated list of preferred cuisines.
  * `maxPriceLevel` must be between 1 and 4.
  * `dietaryRestrictions` is the diner's updated list of dietary restrictions.
* Success: `200` with the updated group: `{ id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] }`.
* Errors:
  * `400` `{ error: string }` when the body has the wrong shape or the new preferences violate validation rules.
  * `404` `{ error: string }` when the group or diner does not exist.
  * `500` `{ error: string }` when saving the updated preferences fails.

### POST /matches

Finds restaurants compatible with all diners in a group and ranks them by compatibility score.

* Parameters: None.
* Body:
  `{ group: { id: string, name: string, diners: { id: string, name: string, preferredCuisines: string[], maxPriceLevel: number, dietaryRestrictions: string[] }[] } }`.
* Success: `200` with an array of match objects: `{ restaurant: { id: string, name: string, cuisines: string[], priceLevel: number, rating: number, dietaryOptions: string[] }, score: number }[]`. Matches are ordered by descending compatibility score. The score ranges from 0 to 1.
* Errors:
  * `400` `{ error: string }` when the body has the wrong shape, group or diner data is invalid, or the group is empty.

## General Errors

These errors may occur across endpoints.

* `400` `{ error: string }` when the request body contains invalid JSON.
* `404` `{ error: string }` when no route matches the requested HTTP method and path.
* `405` `{ error: string }` when the HTTP method is unsupported.
* `500` `{ error: string }` when a route handler throws an unexpected error or rejects.