# Venn
## Different Tastes. One Table.

Venn is a restaurant decision-making application for groups of friends, classmates, or family members who have trouble agreeing where to eat. Users can maintain a collection of restaurants and create groups whose members have different preferences and constraints, such as preferred cuisines, maximum budget, and dietary requirements.

The application helps groups make decisions by finding restaurants that satisfy the group's shared constraints and identifying how well each restaurant matches the members' preferences. This is useful because choosing a restaurant for a group often requires balancing several people's requirements at once rather than simply finding a restaurant that one person likes.

## User Interview

I interviewed a classmate who regularly eats out with friends and has experience choosing restaurants for a group. I learned that deciding where to eat can be difficult when people have different cuisine preferences, budgets, and dietary restrictions. Group members may suggest restaurants that work for some people but not everyone, making the decision take longer.

Based on this feedback, I designed Venn to let groups maintain a collection of restaurants and evaluate them against each member's requirements. I included maximum price levels and dietary restrictions as constraints that restaurants must satisfy, while preferred cuisines contribute to a compatibility score. This allows Venn to filter out unsuitable options and rank the remaining restaurants by how well they match the group's preferences.

## User Stories

### Story 1: Add a Restaurant

#### Statement

> As a group member, I want to add a restaurant to the restaurant collection, so that it can be considered when deciding where our group should eat.

#### Success Criteria

* Given an empty restaurant collection, when I add a valid restaurant, then the collection contains that restaurant.
* Given a restaurant collection containing one restaurant, when I add a different restaurant with a different ID, then the collection contains both restaurants.
* Given a restaurant with multiple cuisines and dietary options, when I add it to the collection, then all of its information is preserved.
* Given a restaurant collection containing several restaurants, when I add another valid restaurant, then all previously stored restaurants remain in the collection.

#### Error Criteria

* Given a restaurant collection containing a restaurant with ID "r1", when I add another restaurant with ID "r1", then the operation reports an error and the collection remains unchanged.
* Given a restaurant with a negative price level or a rating outside the valid rating range, when I attempt to create the restaurant, then the operation reports an error.

### Story 2: View Restaurants

#### Statement

> As a group member, I want to view the restaurants in the collection, so that I can see the options available to our group.

#### Success Criteria

* Given an empty restaurant collection, when I view the restaurants, then I receive an empty collection.
* Given a restaurant collection containing three restaurants, when I view the restaurants, then I receive exactly those three restaurants.
* Given a restaurant collection containing multiple restaurants, when I view the restaurants, then each restaurant's information is included.
* Given a restaurant collection, when I view the restaurants and then modify the returned collection, then the original restaurant collection remains unchanged.

#### Error Criteria

* Given a restaurant collection, when I attempt to create a restaurant collection containing duplicate restaurant IDs, then the operation reports an error.

### Story 3: Update Diner Preferences

#### Statement

> As a group member, I want to update a diner's restaurant preferences, so that restaurant recommendations reflect the group's current needs.

#### Success Criteria

* Given a group containing a diner with a maximum price level of 3, when I change that diner's maximum price level to 2, then the diner's preferences contain a maximum price level of 2.
* Given a group containing a diner who prefers Japanese cuisine, when I add Korean cuisine to that diner's preferred cuisines, then both Japanese and Korean are included in the diner's preferences.
* Given a group containing multiple diners, when I update one diner's preferences, then the other diners' preferences remain unchanged.
* Given a diner with dietary restrictions, when I update their dietary restrictions, then the new restrictions are used by subsequent restaurant-matching operations.

#### Error Criteria

* Given a diner, when I attempt to set their maximum budget to a price level outside 1-4, then the operation reports an error and their previous budget remains unchanged.
* Given a group, when I attempt to update the preferences of a diner who is not a member of the group, then the operation reports an error and the group remains unchanged.

### Story 4: Find Restaurant Matches

#### Statement

> As a group member, I want to find restaurants that match the group's preferences and constraints, so that we can quickly choose a restaurant that works for everyone.

#### Success Criteria

* Given a group whose members have maximum price levels of 3, and a restaurant collection containing restaurants both within and above those budgets, when I find matching restaurants, then restaurants that exceed any member's maximum price level are excluded.
* Given a group containing a member with a dietary restriction, when I find matching restaurants, then restaurants that do not provide a suitable option for that restriction are excluded.
* Given a group whose members prefer different cuisines, when I find matching restaurants, then a restaurant is included when it satisfies the group's required constraints and matches at least one member's preferred cuisine.
* Given a group and restaurant collection containing several matching restaurants, when I find matches, then the results are ordered from highest group compatibility to lowest group compatibility.
* Given a group and restaurant collection containing no suitable restaurants, when I find matches, then the result is empty.
* Given a restaurant that satisfies all group constraints and is preferred by every group member, when I find matches, then that restaurant receives the highest possible compatibility score.

#### Error Criteria

* Given an empty group, when I attempt to find restaurant matches, then the operation reports an error because there are no diners whose requirements can be evaluated.
* Given a group containing a diner with an invalid preference, when I attempt to find restaurant matches, then the operation reports an error rather than producing potentially incorrect recommendations.

### Story 5: Automatically Save Restaurant Collection Changes

#### Statement

> As a group member, I want changes to the restaurant collection to be saved automatically, so that I do not lose restaurant information when Venn shuts down or restarts.

#### Success Criteria

* Given a restaurant collection containing no restaurants, when I successfully add a restaurant, then the updated collection is saved so that it can be restored after a restart.
* Given a restaurant collection containing multiple restaurants, when I successfully add another restaurant, then the saved collection contains all previously stored restaurants and the newly added restaurant.
* Given a restaurant collection containing restaurants, when I attempt an invalid operation that does not change the collection, then the previously saved collection remains unchanged.
* Given a successfully saved restaurant collection, when the application is stopped, then the saved data remains available on disk.

#### Error Criteria

* Given a restaurant collection that has been updated in memory, when saving the updated collection fails because the save file cannot be written, then the operation reports a server error rather than reporting that the change was successfully saved.

### Story 6: Restore Restaurant Collection After Restart

#### Statement

> As a group member, I want Venn to restore my previously saved restaurant collection when it starts, so that I can continue using my restaurant data without entering it again.

#### Success Criteria

* Given a valid saved restaurant collection containing multiple restaurants, when Venn starts, then the collection is restored with the same restaurant IDs, names, cuisines, price levels, ratings, and dietary options.
* Given a valid saved restaurant collection, when Venn starts and I view the restaurants, then all previously saved restaurants are available.
* Given that no save file exists when Venn starts for the first time, when the service initializes, then Venn starts with an empty restaurant collection.
* Given a valid saved restaurant collection, when Venn restores it, then the collection's invariants are preserved.

#### Error Criteria

* Given a save file containing invalid JSON, when Venn starts, then loading reports an error instead of silently accepting the invalid data.
* Given a save file containing duplicate restaurant IDs or invalid restaurant data, when Venn starts, then loading reports an error instead of restoring a collection that violates the model's invariants.

### Story 7: Create a Dining Group

#### Statement

> As a group member, I want to create a dining group and add its members, so that we can organize everyone's preferences and find restaurants that work for us.

#### Success Criteria

* Given no existing group, when I create a group with a valid name and at least one diner, then the group is created with the supplied members.
* Given a group being created, when I add multiple diners with different cuisine preferences, maximum price levels, and dietary restrictions, then each diner's information is stored correctly.
* Given an existing group, when I create another group with a different ID, then both groups remain available.
* Given a group containing multiple diners, when I view the group, then I can see all its members and their preferences.

#### Error Criteria

* Given a group creation request with an empty name or no diners, when I attempt to create the group, then the operation reports an error and no group is created.
* Given a group containing a diner with invalid preferences, when I attempt to create the group, then the operation reports an error and no invalid group is created.
* Given an existing group with a particular ID, when I attempt to create another group with the same ID, then the operation reports an error and the existing group remains unchanged.

### Story 8: Remove a Restaurant

#### Statement

> As a group member, I want to remove a restaurant from the restaurant collection, so that outdated or unavailable restaurants are no longer considered when finding matches.

#### Success Criteria

* Given a restaurant collection containing multiple restaurants, when I remove a restaurant by its ID, then that restaurant is no longer in the collection.
* Given a restaurant collection containing multiple restaurants, when I remove one restaurant, then all other restaurants remain unchanged.
* Given a restaurant collection containing a restaurant, when I remove that restaurant, then subsequent restaurant-matching operations no longer consider it.
* Given a restaurant collection containing multiple restaurants, when I view the collection after removing a restaurant, then only the remaining restaurants are returned.

#### Error Criteria

* Given a restaurant collection that does not contain a particular ID, when I attempt to remove a restaurant with that ID, then the operation reports an error and the collection remains unchanged.
* Given a restaurant collection, when I attempt to remove a restaurant using an invalid or empty ID, then the operation reports an error and the collection remains unchanged.


### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

## Final Design

### Design Overview

Venn is organized into several layers that separate the application's domain logic, data persistence, backend communication, and user interface.

**Model Layer**

The model layer contains the core domain classes:

- `Restaurant` represents a restaurant and stores its identifying information, cuisines, price level, rating, and dietary options. It validates restaurant data when an instance is created.
- `RestaurantCollection` manages the collection of restaurants, including adding and removing restaurants while maintaining collection invariants.
- `Diner` represents a member of a dining group and stores their preferred cuisines, maximum price level, and dietary restrictions. It validates diner information and protects its internal preference data.
- `Group` represents a dining group and manages its diners. It validates group information and supports updating a diner's preferences without modifying the original group.

The matching logic uses the group and restaurant models to determine which restaurants satisfy the group's constraints and calculate compatibility scores.

**Backend Layer**

The backend is responsible for handling HTTP requests and coordinating application operations.

- `AppService` manages the restaurant collection, dining groups, and persistence operations. Its `save()` method writes the current application data to disk.
- The service initialization and loading functions restore restaurant and group data from the persistence file when the application starts.
- The route handlers in `routes.ts` implement the application's API endpoints. They validate incoming requests, call the appropriate service or model operations, and return HTTP responses.
- The persistence module provides JSON file reading and writing functions.

**Client and View Layers**

The frontend is separated into an API client, view functions, and a UI controller.

- `api.ts` provides typed functions for communicating with backend endpoints, including retrieving restaurants and groups, creating groups, updating diner preferences, removing restaurants, and finding matches. These functions return `Result` values and validate successful responses.
- `view.ts` contains rendering functions such as `renderRestaurants`, `renderGroups`, `renderGroupDetails`, `renderMatching`, and `renderMatches`. These functions generate the HTML for different application views without directly communicating with the backend.
- `VennApp` in `browser.ts` manages the user interface, handles navigation and user interactions, and connects the API client with the view functions.

### Design Strengths

**1. Separation of Responsibilities**

One strength of the design is that responsibilities are separated across different layers. The model classes manage domain data and enforce invariants, the backend handles requests and persistence, the API client manages communication, and the view functions handle rendering. This makes individual parts of the application easier to understand, test, and modify. For example, the restaurant-matching functionality can be tested independently of the user interface, while view rendering can be tested without requiring a running backend.

**2. Validation and Error Handling**

Another strength is the consistent validation of data at different boundaries. Model constructors enforce domain invariants, backend routes validate incoming requests, and the API client checks successful responses before passing data to the frontend. The use of `Result` values in the client also allows API failures to be handled explicitly rather than relying on successful responses or allowing errors to go unnoticed. This makes the application more robust when users provide invalid information or when backend operations fail.

### Design Weaknesses and Potential Improvements

**1. File-Based Persistence Limits Scalability**

The application currently stores restaurants and groups together in a JSON file. This is straightforward to implement and works for the current scope, but it could become difficult to maintain as the application grows. For example, frequent updates to a large collection would require reading and writing the entire file, and simultaneous operations could potentially cause conflicting writes. If Venn needed to support many users or larger amounts of data, the persistence layer could be replaced with a database such as SQLite or PostgreSQL. Keeping persistence operations behind the service and persistence modules would make this transition easier without requiring major changes to the rest of the application.

**2. The Frontend Controller May Become Too Large**

Another weakness is that `VennApp` currently handles navigation, user interaction, API calls, and page updates. Although the view functions are separated from the controller, adding more user stories and interface functionality could make `browser.ts` increasingly difficult to maintain. For example, adding features such as editing groups, managing multiple saved collections, or displaying more detailed matching information would introduce additional event handlers and state management. One possible improvement would be to split the controller into smaller page-specific controllers or adopt a component-based frontend framework such as React. This would allow each page and its interactions to be managed independently as the application evolves.

## Demo Video

[Watch the Phase 3 Demo](https://youtu.be/VLFDRNQ_-xA)

## Running the app

The frontend and backend run together from the same server. Start the app with `pnpm start`, then open `http://localhost:3000`. The browser UI sends requests to the backend's REST API on that same origin, so there is no separate mock server or API URL to configure.

The server uses `PORT` to choose its HTTP port and `DATA_FILE` to choose its JSON persistence file. By default, it uses port `3000` and `data/restaurants.json` (the included sample data). For a deployment, set `DATA_FILE` to a writable location on a persistent volume so changes survive restarts. For example:

```sh
PORT=8080 DATA_FILE=/var/lib/venn/data.json pnpm start
```

The selected data file stores both restaurants and dining groups. Keep the file path stable between restarts and ensure the server process can write to its parent directory.

### Deploying on Vercel

`vercel.json` builds the browser bundle into `public/` and deploys the REST API as a Vercel Function under `/api`. Vercel Functions do not keep writes to local files between invocations, so the Vercel API uses a private Vercel Blob store for shared data. In the Vercel project, create a **private Blob store** and connect it to this project; Vercel then provides the Blob credentials to the function. The first request uses the included restaurant and group sample data until the first successful change is saved to Blob.

The public demo has no user accounts, so visitors can add and remove restaurants and create groups. Keep that in mind when sharing the URL.
