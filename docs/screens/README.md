---
aliases: [Screens]
tags: [casa, screens]
---
# Screen mockups

[[Home]] · [[prd|PRD]] · [[brand-kit|Brand Kit]]

Design mockups of every v1 screen and the v1.1 onboarding flow, exported from the "Casa Del Cocktail Screens" design canvas (October 2026). Open any `.html` file in a browser to see it (in Obsidian, clicking a link below opens it in your browser); the bottom navigation links between them.

**These are visual references, not app code.** Build the real screens in React following `CLAUDE.md`, the PRD and the brand kit, and use these files to match layout, spacing, copy and colors. Don't copy their inline styles into the app; use the brand CSS variables and CSS Modules instead.

| File | Screen | Things to notice |
|---|---|---|
| [home.html](home.html) | Home | Greeting, "You can make 14" card, low bottles and ready favorites, Tonight's pick, responsible-drinking note, settings button |
| [bar-cart.html](bar-cart.html) | Bar Cart | Filter buttons, collapsible sections, spirits grouped by family, bottle name first and type second, level chips, "1 low" badges on closed groups |
| [add-items.html](add-items.html) | Add items sheet | Search and Browse tabs, "You have 1" hints, confirm step with an optional bottle name per pick |
| [make-now.html](make-now.html) | Make Now | Count header, Allow swaps switch, source filter, cards marked Ready or Swap, source tags |
| [recipe-detail.html](recipe-detail.html) | Recipe detail | Swap note, ingredients marked have / swap / missing (icon and word), method, favorite button |
| [unlock.html](unlock.html) | Unlock | Ranked suggestions with the mustard starburst "+N" badge, expanded top card, "I bought it" button |
| [favorites.html](favorites.html) | Favorites | "Ready to make" and "Missing something" sections |

## v1.1: first-run onboarding

Shown once, the first time someone opens the app. The tour screens have no bottom navigation. Open `onboarding-1-welcome.html` and click through.

| File | Screen | Things to notice |
|---|---|---|
| [onboarding-1-welcome.html](onboarding-1-welcome.html) | 1. Welcome | Blob illustration with a coupe, "Welcome to Casa.", **Show me around** button, **Skip** top right |
| [onboarding-2-stock.html](onboarding-2-stock.html) | 2. Stock your cart | Preview of bottle rows with level chips, back arrow, progress dots |
| [onboarding-3-make-now.html](onboarding-3-make-now.html) | 3. See what you can make | Preview cards: one Ready, one Swap |
| [onboarding-4-unlock.html](onboarding-4-unlock.html) | 4. Find your next bottle | Unlock preview with the starburst (allowed here because it previews Unlock), **Stock my cart** and **I'll do it later** |
| [onboarding-5-pick-bottles.html](onboarding-5-pick-bottles.html) | 5. What's on your cart? | Tap-to-pick pills by category (picked = Avocado fill with a check), search for anything else, "N picked" bar, **Add N bottles and start**. No bottle names here; those can be added later |

**Onboarding rules:** every screen has **Skip** (goes to Home). Screens 2 to 5 have a back arrow. Progress dots show steps 1 to 4. Screen 5 is not counted in the dots. "Add N bottles and start" and "I'll do it later" both finish onboarding and go to Home. An **age question** (no mockup; added after these were made) comes right after Welcome and has no Skip; see PRD section 13.

## v1.5: Recipe Book and drink lists

Drawn November 30, 2026 for PRD section 16 (roadmap step 13.1). In these mockups the **Favorites tab is now Recipes** (book icon). Open `recipes-all.html` and click through.

| File | Screen | Things to notice |
|---|---|---|
| [recipes-all.html](recipes-all.html) | Recipes: All (the Recipe Book) | All / Favorites switch, search by name or ingredient, teal filter buttons (Can make now and sources on one row, base spirits on a second row that scrolls sideways), A to Z cards marked Ready / Swap / Missing with icon and word, a **Save to list** button and the heart on every card |
| [recipes-all-empty.html](recipes-all-empty.html) | Recipes: nothing found | Friendly message and a **Clear search and filters** button |
| [recipes-favorites.html](recipes-favorites.html) | Recipes: Favorites | The v1 Favorites screen unchanged, then **My lists**: name, "N drinks · N ready", and a **New list** row |
| [list.html](list.html) | A list ("Date night") | Back arrow, **Edit**, Ready to make / Missing something in the list's own order, cards like the Recipe Book |
| [list-edit.html](list-edit.html) | A list, editing | Name field (renames the list), numbered rows with up and down arrows (greyed out at the ends) and a remove button, **Delete list**, undo bar after removing a drink |
| [list-delete.html](list-delete.html) | Delete list (confirm sheet) | "The drinks stay in the app", rust **Delete list**, outlined **Keep it** |
| [save-to-list.html](save-to-list.html) | Save to list sheet | A checkbox per list, **New list** name field with **Add**, **Done** |

**Changed after these were drawn (November 30, 2026):** the switch says **All / Saved**, not All / Favorites. Saved is one card of lists with **Favorites pinned first** (heart icon), then your lists and New list; the hearted drinks moved to their own Favorites page, laid out like `list.html` without Edit. Lists also got an optional description: a box under List name in Edit, shown under the title. See PRD section 16.

**Not drawn:** the **Save to list** button on the recipe page goes next to the heart, in the same style. With no lists yet, My lists shows one line ("No lists yet. Make one for date night, the patio, whatever you like.") above the New list row.

## v1.6: Small wins

Drawn November 30, 2026 for PRD section 17 (roadmap step 14.1). One preview page instead of a full set, because the changes are small and reuse v1.5 layouts. Dashed teal outlines on it only mark what's new.

| File | What it shows |
|---|---|
| [v1-6-preview.html](v1-6-preview.html) | 1. Home with the new full-width "12 drinks made" card (teal number, "Last: Negroni, yesterday"). 2. Drinks I've made: day headings, glass, name, time and a remove button per entry, undo bar. 3. List Edit with the Color row (None plus five labeled swatches). 4. A list page with its blob in the list's color. 5. The Save to list sheet with color dots. 6. The six Fill rise glasses, empty and full with the check |

## v1.7: Add my own recipe

Drawn November 30, 2026 for PRD section 18 (roadmap step 15.1). "[Your Book]", "[Another Book]" and "[Author]" stand in for real books; never put a real book recipe in a mockup. Dashed teal outlines on `my-recipe.html` only mark what's new.

| File | Screen | Things to notice |
|---|---|---|
| [recipes-all-mine.html](recipes-all-mine.html) | Recipes: All, with your recipes | **Add recipe** button above the search, **My recipes** and book buttons in the source row, your recipes' cards say "My recipe" or "Book, p. 42" |
| [recipe-form.html](recipe-form.html) | New recipe, Save tapped while empty | A message at the top, then each problem in rust under its field (icon and words). Glass and method are drop-downs (rocks, built by default). Source switch: My recipe / From a book |
| [recipe-form-filled.html](recipe-form-filled.html) | New recipe, filled, from a new book | Book drop-down with **New book…** opening title and author; page number. Ingredient rows: picker button, amount, unit, Optional and Garnish; "top" needs no amount; "½" is a fine amount. Steps as numbered boxes. **Cancel** and **Save recipe** stay at the bottom |
| [ingredient-picker.html](ingredient-picker.html) | Choose an ingredient (sheet) | The Add items search; results note the category and "On your cart" |
| [my-recipe.html](my-recipe.html) | Your recipe's page | The usual recipe page with **Edit** at the top and **Delete recipe** under I made this; source tag "My recipe" |
| [recipe-delete.html](recipe-delete.html) | Delete recipe (confirm sheet) | "It comes off your favorites and lists. Drinks you logged … stay in your history." **Keep it** first, then a rust **Delete recipe** |

**Shared across the main screens (not onboarding):** bottom navigation with Bar Cart and Make Now on the left, a round Amber Home button in the center (level with the other tabs), Unlock and Favorites (Recipes from v1.5) on the right. The active tab is Deep Amber and bold.

**Sample data:** names, counts and bottles are placeholders that tell one consistent story (Campari is missing, so Unlock suggests it). "[Your Book], p. 42" stands in for the real book. The real app computes all of this from the data.
