# Spoonful recipes

A single-page, 100% vegetarian recipe app. Open `index.html` in any browser (no server needed). 449 recipes in 7 groups:

- **Telugu kitchen** (211, cooked the usual way with onion and garlic): pappu (15), pulusu (26), charu & rasam (20), sambar (16), kooralu & vepudu (52), vankaya kooralu (16), curd dishes (41), pachadi & podi, tiffins, Telugu sweets
- **Brahmin & temple**: a separate section of no onion, no garlic dishes (marked 🌿)
- **Home kitchen**: dals, curries, South Indian, rice & breads, breakfast, snacks, curd dishes, chutneys, drinks
- **Cafe**: coffee, tea & mocktails, shakes, breakfast, sandwiches & burgers, snacks, pasta & pizza
- **Bakery** (all eggless), **Desserts** (Indian, Telugu, global), **World** cuisines

Features:
- Servings slider 1–100 rescales every ingredient in grams/ml plus spoons, cups and pieces
- Ingredient ratio bar and per-ingredient ratio to the main ingredient
- Animated step-by-step slides with built-in timers; amounts inside steps follow the slider
- Cup & spoon guide: cup/tbsp/tsp in grams for common ingredients, everyday sizes, oven temperatures

Recipes live in `data/*.js`. Quantities are stored for ONE person and scale linearly.

- `node tools/check.js` validates every recipe (ids, units, step codes, `{ingredient}` references)
- `node tools/audit.js` flags unrealistic per-person amounts (salt, spices, portion weight)
