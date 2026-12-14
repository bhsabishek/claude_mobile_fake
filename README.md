# Spoonful recipes

A single-page, 100% vegetarian recipe app. Open `index.html` in any browser (no server needed). 935 recipes in 8 groups:

- **Telugu kitchen** (211, cooked the usual way with onion and garlic): pappu (15), pulusu (26), charu & rasam (20), sambar (16), kooralu & vepudu (52), vankaya kooralu (16), curd dishes (41), pachadi & podi, tiffins, Telugu sweets
- **Brahmin & temple**: a separate section of no onion, no garlic dishes (marked 🌿)
- **Home kitchen**: dals, curries, South Indian, rice & breads, breakfast, snacks, curd dishes, chutneys, drinks
- **Cafe**: coffee, tea & mocktails, shakes, breakfast, sandwiches & burgers, snacks, pasta & pizza
- **Bakery** (all eggless), **Desserts** (Indian, Telugu, global), **World** cuisines
- **Café dessert book**: all 500 desserts from the café dessert catalogue, in its 22 categories and numbered in catalogue order. Every one is a full eggless, vegetarian recipe. Aquafaba, curd, custard powder or condensed milk replace eggs, and agar replaces gelatin. `data/dessertbook.js` is generated: edit `tools/gen_dessertbook*.js` and run `node tools/build_dessertbook.js`. Cakes and tarts are written per slice of a 20 cm tin (8 servings).
- **Egg and eggless**: 301 recipes that traditionally use egg (choux, crème caramel, brûlée, tiramisu, chiffon, soufflés, cheesecakes, brioche, French toast and more) have a with-egg version and an eggless version. A switch on the recipe page picks one; the choice is remembered. The egg versions are built by `tools/eggify.js` and written to `data/eggs.js` with `node tools/build_eggs.js`.
- **Restaurant and catering style**: the core restaurant dishes (paneer butter masala, paneer tikka masala, kadai and matar paneer, palak paneer, dal tadka, dal makhani, rajma, chole, dum aloo, kurma, kadhi, pav bhaji, veg dum biryani, pulao, fried rice, hakka noodles, chilli paneer, manchurian) use restaurant methods and portions; see `tools/restaurant.js`. From 20 servings up, every recipe shows a catering guide: batch weight, pot size, pressure-cooker and frying batches, and how to season and hold large quantities.

Features:
- Servings slider 1–100 rescales every ingredient in grams/ml plus spoons, cups and pieces
- Ingredient ratio bar and per-ingredient ratio to the main ingredient
- Animated step-by-step slides with built-in timers; amounts inside steps follow the slider
- Cup & spoon guide: cup/tbsp/tsp in grams for common ingredients, everyday sizes, oven temperatures

Recipes live in `data/*.js`. Quantities are stored for ONE person and scale linearly.

- `node tools/check.js` validates every recipe (ids, units, step codes, `{ingredient}` references)
- `node tools/audit.js` flags unrealistic per-person amounts (salt, spices, portion weight)
