---
aliases: [PRD]
tags: [casa, prd]
---
# Casa Del Cocktail: Product Requirements Document (PRD)

[[Home]] · [[project-brief|Brief]] · [[brand-kit|Brand Kit]] · [[roadmap|Roadmap]] · [[screens/README|Screens]] · [[decisions|Decisions]]

**Version:** 0.2 (draft) | **Date:** October 13, 2026 (bottles, Bar Cart layout and navigation updated after the screen mockups; v1.1 onboarding added November 1, 2026; v1.5 Recipe Book and drink lists added November 30, 2026; v1.6 small wins added November 30, 2026; v1.7 Add my own recipe added November 30, 2026)

---

## 1. Overview

Casa Del Cocktail is a virtual bar cart that runs in the browser. You add what's on your shelf, and the app shows:
1. which cocktails you can make **right now**, and
2. which **one more ingredient** would unlock the most new cocktails.

Recipes come from a curated starter set and from your own cocktail book, each tagged with its source.

**Version 1 is a working prototype** that runs on your own computer (localhost), stores data in the browser, and has no accounts.

## 2. Goals and non-goals

**Goals for v1**
- Set up a bar cart quickly (about 40 items in a few minutes)
- Accurately show what you can make, using sensible substitution rules
- Show which single purchase unlocks the most new cocktails
- Save favorites
- Track bottle levels and flag refills
- Never lose data (export/import backup)

**Non-goals for v1**
- Barcode scanning or photo recognition
- Accounts, login, syncing between devices
- Phone install (PWA), offline mode, public hosting
- An in-app recipe editor (book recipes come in through a file)
- ~~Age gate~~ → added November 1, 2026, after the app went public (section 13)

## 3. Users

| User | Description | Main need |
|---|---|---|
| **The owner** (you, primary) | Has a bar cart and a cocktail book; wants to use both more | "What can I make tonight?" and "What should I buy next?" |
| **A friend** (secondary) | Opens the app on your computer, or later their own device | Quick, non-intimidating suggestions |
| **A beginner** (future) | Starting a first bar cart | Guidance on what to buy first |

## 4. User stories

Format: *As a [user], I want [action] so that [benefit].* **Must** = needed for v1. **Should** = in v1 if time allows. **Later** = after v1.

### Bar cart
| # | Story | Priority |
|---|---|---|
| C1 | As the owner, I want to search for an ingredient by typing a few letters so I can add it quickly. | Must |
| C2 | As the owner, I want to tick off many items at once from category checklists (spirits, liqueurs, bitters…) so that first-time setup is fast. | Must |
| C3 | As the owner, I want to confirm the item I picked before it's added, so I don't add the wrong thing. | Must |
| C4 | As the owner, I want to optionally name each bottle (for example, "Jose Cuervo Especial Silver") so I know exactly what I have, while recipes still match on its type (Blanco tequila). | Must |
| C5 | As the owner, I want to set each bottle's level (Full / Half / Low / Empty) so I know what's running out. | Must |
| C6 | As the owner, I want to remove a bottle from my cart, with undo. | Must |
| C7 | As the owner, I want my cart grouped by category, with spirits grouped by family (Tequila, Mezcal, Whiskey, Gin…), so a big collection stays organized. | Must |
| C8 | As the owner, I want a list of bottles marked Low so I know what to restock. | Should |
| C9 | As the owner, I want to own several bottles of the same type (two blanco tequilas) and see each one separately. | Must |
| C10 | As the owner, I want to collapse and expand each section and family, so I only see what I care about. | Must |
| C11 | As the owner, I want filter buttons (by category, and "Running low") at the top of my cart. | Should |
| C12 | As the owner, I want finished or removed bottles kept in a "past bottles" list with the date, so a history feature can use them later. No screen for this in v1. | Must |

### Make Now
| # | Story | Priority |
|---|---|---|
| M1 | As the owner, I want to see every cocktail I can make with my cart right now. | Must |
| M2 | As the owner, I want garnishes, optional ingredients and basics (ice, water, sugar) to be ignored so that results aren't too strict. | Must |
| M3 | As the owner, I want to turn on **"Allow swaps"** so that recipes needing a specific type (white rum) also show when I have a related one (dark rum), clearly labeled as a swap. | Must |
| M4 | As the owner, I want to filter results by source (starter set or my book). | Must |
| M5 | As the owner, I want to search and filter by base spirit. | v1.5, in the Recipe Book (section 16) |
| M6 | As the owner, I want to filter to non-alcoholic recipes. | v1.2 (section 14) |

### Unlock
| # | Story | Priority |
|---|---|---|
| U1 | As the owner, I want to see a ranked list of single ingredients I don't own, with how many new cocktails each would unlock. | Must |
| U2 | As the owner, I want to tap a suggestion and see exactly which cocktails it unlocks. | Must |
| U3 | As the owner, I want to add a suggested ingredient straight to my cart after I buy it. | Should |

### Recipes and favorites
| # | Story | Priority |
|---|---|---|
| R1 | As the owner, I want a recipe detail page with ingredients, amounts, method, glass and source (book, page). | Must |
| R2 | As the owner, I want each ingredient on the recipe page marked as "have it," "swap," or "missing." | Must |
| R3 | As the owner, I want to save and unsave favorites. | Must |
| R4 | As the owner, I want my favorites list to show which ones I can make right now. | Must |

### Home, data and settings
| # | Story | Priority |
|---|---|---|
| H1 | As the owner, I want a simple home screen with a summary (cocktails I can make, items running low, a "tonight's pick" suggestion). | Must |
| D1 | As the owner, I want to export my cart and favorites to a file and import it back, so I never lose my data. | Must |
| D2 | As the owner, I want my book's recipes to load automatically if the private recipe file exists, and the app to work fine if it doesn't. | Must |
| D3 | As a visitor, I want to see a short responsible-drinking note. | Must |

## 5. Feature list: MVP vs later

### MVP (v1)
1. **Bottom navigation** with a round Home button in the center, level with the other tabs
2. **Home** (simple summary, placeholder for future features)
3. **Bar Cart:** a list of bottles (several per type allowed) with optional bottle names; search, filter buttons, collapsible sections with spirits grouped by family; category checklists, confirm-before-add, levels, remove with undo; finished bottles kept as "past bottles"
4. **Make Now:** smart matching, "Allow swaps" toggle, source filter
5. **Unlock:** ranked "one more ingredient" suggestions
6. **Favorites**
7. **Recipe detail** with have/swap/missing markers and source tag
8. **Recipe data:** ~50-100 starter recipes and private book recipes, all tagged by source
9. **Export / Import** backup
10. **Responsible-drinking note**
11. **Settings** (small: Allow swaps default, export/import, about)

### Later (rough order)
~~**Smarter Unlock counting**~~ → v1.3 (section 7, "Unlock calculation")

1. ~~In-app "Add my own recipe" form, including adding a new recipe source (a book)~~ → v1.7 (section 18). The book is added in the recipe form, not from Make Now.
2. Refill reminders and a shopping list
3. ~~Bottle history: every bottle I've ever owned, with dates (built on the v1 "past bottles" list)~~ → v1.2 (section 14)
4. Home features: photos of your drinks, highlighted favorites
5. ~~Non-alcoholic filter and a mocktail recipe set~~ → v1.2 (section 14)
6. PWA: install on phone, offline mode, free hosting
7. Barcode scanning, with a confirm-each-scan step (could fill in bottle names automatically)
8. Photo recognition of bottles; photo import of book pages
9. Recipe import from a public API
10. Accounts and sync
11. ~~Age gate (required before any public launch)~~ → done November 1, 2026: an age question after the welcome screen (section 13)
12. ~~**"I made this"** button on the recipe page: logs that you made the drink, without changing bottle levels (the app can't know how much was poured). Plays the Fill rise animation ([[motion|Motion guide]]). Planned for v1.4, roadmap step M.4. **Needs a small data change:** a new saved list of made drinks, so the store version and the backup version go up, with a migration for old saves and old backup files.~~ → done November 18, 2026 (step M.4): saved as made drinks (section 8)
13. **Party Mode:** plan a drinks party, share a link so guests say what they'll bring, and print the menu. The first feature that needs a server. Planned, not scheduled (section 15, [[party-mode|Party Mode]]).
14. ~~**Drinks I've made:** a screen that shows the made-drinks log from **I made this** (v1.4), newest first.~~ → v1.6 (section 17)
15. ~~**Fill rise in the recipe's own glass:** after **I made this**, the glass that fills matches the recipe.~~ → v1.6 (section 17)
16. ~~**A color for each drink list:** pick one of the brand colors per list.~~ → v1.6 (section 17)
17. ~~**Your own recipes in drink lists and the Recipe Book**~~ → v1.7 (section 18): they work everywhere recipes do.
18. **Your own ingredients** in the recipe form, with a category and family so matching still works (left out of v1.7, section 18).
19. **"Any of this family"** (matching rule 4) as an option in the recipe form.
20. **Edit or delete a book** you added in the recipe form (and update its recipes).

### Maybe (ideas to weigh, not planned)
- ~~Smarter Unlock counting~~ → Later list, next after v1.2 (November 16, 2026)
- **Save this menu as a list:** a button on the Party ended screen that keeps a party's menu as a recipe list (needs Recipe lists and Party Mode).
- ~~**Recipe lists:** your own named lists of recipes, like playlists~~ → v1.5 (section 16, "drink lists"), November 30, 2026
- **A drink list becomes a party menu in one tap** (needs drink lists and Party Mode).

## 6. Key screens

The layout is **mobile-first**: on your computer it shows as a phone-width column centered in the browser window. That keeps your sketched bottom navigation and makes the later move to a phone easy.

### Navigation (from your sketch)

```
+------------------------------------------+
|                                          |
|               (screen)                   |
|                                          |
+------------------------------------------+
|  [Cart] [Make] ( HOME ) [Unlock] [Faves] |
+------------------------------------------+
```
- Four tabs: **Bar Cart**, **Make Now**, **Unlock**, **Favorites**, two on each side. **v1.5:** the Favorites tab becomes **Recipes** (section 16)
- Center: a **round Home button** (Amber fill, about 52px), **level with the other tabs**, not raised above the bar
- Settings: a small gear icon in the Home screen header
- The screen mockups (Design canvas "Casa Del Cocktail Screens") show the intended look of every screen

### Screen list

| Screen | What's on it |
|---|---|
| **Home** | Greeting ("Welcome back to Casa"), "You can make **14** cocktails" (taps through to Make Now), "**2** bottles running low," "Tonight's pick" (one random makeable cocktail), responsible-drinking note. Placeholder for future features. |
| **Bar Cart** | Bottle count, "Add items" button, search ("Search by bottle or type"), a row of filter buttons (All, Running low, Spirits, Liqueurs, Bitters, Mixers); "Running low" stands out with the Low colors. Sections by category, each **collapsible**. **Spirits are grouped by family** (the top of each ingredient family: Tequila, Mezcal, Whiskey, Gin, Rum…), and each family collapses too; a closed family shows its bottle names in one line plus a "1 low" badge when needed. Each bottle row shows the **bottle name first and its type underneath** (or just the type with "Add a bottle name"), plus its level chip (tap to change). |
| **Add items (sheet)** | Two modes: **Search** (type-ahead results) and **Browse** (category checklists with multi-select). A result you already own says so ("You have 1: Espolòn Blanco"); picking it adds a second bottle. Ends with a **confirm** step ("Add these 2 bottles?") with an optional **bottle name** field for each pick. |
| **Make Now** | Count header, "Allow swaps" toggle, source filter (All / Starter set / *[Book]*), list of cocktail cards. Swap cards are labeled ("Swap: dark rum for white rum"). |
| **Unlock** | Ranked list: "**Add Campari**, +6 cocktails" with starburst badge. Tap to expand the list of cocktails it unlocks. |
| **Favorites** | Saved cocktails, split into "Ready to make" and "Missing something." |
| **Recipe detail** | Name, glass icon, method, ingredient list with ✓ have / ⇄ swap / ✗ missing, steps, source tag ("From *[Book]*, p. 42"), favorite button. |
| **Settings** | Allow swaps default, Export my cart, Import a backup, About and responsible-drinking note. |

**Empty states** use the sample copy from the brand kit (for example, empty cart: "Your cart's looking a little bare…").

## 7. Matching rules (the core logic)

This is the heart of the app and the part most worth getting right, and testing.

### Ingredient family tree
Every ingredient can have a **parent**, forming a family tree:

```
spirit
 └─ rum
     ├─ white rum
     ├─ dark rum
     └─ aged rum
 └─ whiskey
     ├─ bourbon
     └─ rye whiskey
```

### Rules
1. **General recipe, specific bottle: match.** Recipe says "rum," you have "dark rum": ✓ can make.
2. **Specific recipe, specific bottle: exact match needed.** Recipe says "white rum," you have "dark rum": ✗ not by default (specific beats general).
3. **Swaps (the override).** With **Allow swaps** on, rule 2 relaxes: a specific ingredient can be filled by a sibling in the same family (dark rum for white rum). The cocktail shows as **"with a swap,"** never as a perfect match.
4. **Recipe-level flexibility.** A recipe's author can mark an ingredient as "any of this family is fine" (for example, "any orange liqueur"), which works like a swap without needing the toggle.
5. **Ignored ingredients:** garnishes, ingredients marked optional, and "always on hand" basics (ice, water, plain sugar, salt).
6. **Bottle levels:** Full, Half and Low count as owned. **Empty does not.** An ingredient is owned if **any** of its bottles is Full, Half or Low (two blanco tequilas, one Empty and one Half, means you have blanco tequila).
7. **Swaps never cross families.** Rum never stands in for gin.
8. **No-swap ingredients.** Some family members are too different to stand in for each other (sweet and dry vermouth, fino and oloroso sherry, spiced rum, blue curaçao). An ingredient marked `noSwap` can't fill in for a sibling, and a sibling can't fill in for it, even with **Allow swaps** on. Rules 1 and 4 still apply: a recipe that says "vermouth," or marks vermouth as "any of this family," accepts any vermouth you own.

### Unlock calculation
*Changed in v1.3. Until then, Unlock credited the ingredient exactly as the recipe names it, so "gin" and "London dry gin" counted apart.*

1. **Test every bottle.** For every ingredient you **don't** own (no bottles, or all its bottles Empty), pretend you bought it and count the recipes you can't make now but could then. Matching rules 1 to 8 decide, so one bottle of London dry gin gets credit for recipes that ask for "gin" and for "London dry gin." With swaps on, swap matches count as makeable.
2. **Rank** by that count, highest first. On a tie:
   - **Fewer swaps first,** counting only swaps where the new bottle is the stand-in. Buying what the recipe names beats a stand-in: Amaro Nonino before "any amaro," cognac before "any brandy."
   - **Then by family, and inside a family the more general ingredient first** ("gin" before "London dry gin"). The general-first rule never pushes a specific bottle below a different family.
   - **Then alphabetical by id.**
3. **Hide repeats.** Going down the ranking, a suggestion is hidden when one suggestion above it already unlocks every recipe it would. Plymouth gin only shows if it unlocks something London dry gin doesn't; simple syrup hides behind demerara syrup, which covers the same recipes and more.
4. **Show the top 10** that are left.

The Unlock screen itself doesn't change: each card still names one ingredient and the cocktails it unlocks, and "I bought it" adds that ingredient as a Full bottle.

## 8. Data needed

All data is stored as JSON. These are plain-English descriptions; Claude Code will turn them into TypeScript types.

### Ingredient (built into the app)
| Field | Example | Notes |
|---|---|---|
| id | `white-rum` | Unique, lowercase |
| name | White rum | Display name |
| category | spirit | spirit, liqueur, fortified wine/vermouth, wine and beer, bitters, syrup, juice, mixer, garnish, other |
| parentId | `rum` | Family tree; empty at the top |
| aliases | "light rum", "silver rum" | Helps search |
| alcoholic | true | For the mocktail filter later |
| alwaysOnHand | false | true for ice, water, sugar, salt |
| noSwap | true | Optional. Rule 8: never swaps in or out. Left off most ingredients |

### Recipe
| Field | Example | Notes |
|---|---|---|
| id | `daiquiri` | Unique |
| name | Daiquiri | |
| ingredients | list (see below) | |
| steps | "Shake with ice. Strain into a chilled coupe." | List of short steps |
| glass | coupe | coupe, rocks, highball, martini, collins, flute, mug, other (picks the glass icon) |
| method | shaken | shaken, stirred, built, blended |
| tags | classic, sour | Free tags; includes `non-alcoholic` |
| source | `{ type: "book", title: "…", author: "…", page: 42 }`, `{ type: "starter" }`, or `{ type: "mine" }` (v1.7, your own recipe) | Required on every recipe |

Each **recipe ingredient**:
| Field | Example | Notes |
|---|---|---|
| ingredientId | `white-rum` | Must match an ingredient id |
| amount / unit | 2 / oz | Unit: oz, ml, dash, barspoon, tsp, piece, top |
| optional | false | Ignored when matching |
| garnish | false | Ignored when matching |
| anyOfFamily | false | Rule 4: any member of this family is fine |

### Your data (stored in the browser)
| Item | Fields |
|---|---|
| Bottle (the cart is a list of these) | id (unique), ingredientId, name (optional bottle name or brand, e.g. "Jose Cuervo Especial Silver"), level (full/half/low/empty), addedAt |
| Past bottle | everything a bottle has, plus finishedAt. A bottle moves here when removed, instead of being deleted |
| Favorite | recipeId, savedAt |
| Made drink | recipeId, madeAt. One entry per **I made this** tap (v1.4); never changes bottle levels. Saves before v1.4 start with an empty list |
| My recipe | a full recipe (as above), id starting with `mine-`, source `mine` or a book. v1.7 (section 18); saves before v1.7 start with none |
| Book (yours) | id, title, author. Remembered for the recipe form's source picker. v1.7 (section 18) |
| Drink list | id (unique), name, description (optional, up to 120 characters), color (optional: amber, mustard, avocado, teal or rust; v1.6, section 17), recipeIds (in the order you set), createdAt. v1.5 (section 16); saves before v1.5 start with no lists |
| Settings | allowSwaps (on/off), onboardingDone (true/false, default false; v1.1, see section 13), ageConfirmed (true/false, default false; age gate, see section 13) |

Several bottles can share one ingredientId. Matching never looks at bottles directly: the app first works out the **set of owned ingredient ids** (every ingredient with at least one bottle that isn't Empty) and passes that to the matching logic.

### Export file
One JSON file containing a version number, export date, bottles, past bottles, favorites, made drinks, drink lists and settings. Files from before v1.4 (version 3 and older) import with an empty made-drinks list. Files from before v1.5 (version 4 and older) import with no drink lists. Files from before v1.7 (version 5 and older) import with no recipes or books of your own. Import replaces current data after a confirmation ("This will replace your current cart. Continue?").

### Recipe files
| File | Contents | In git? |
|---|---|---|
| `src/data/ingredients.json` | The ingredient list and family tree | Yes |
| `src/data/recipes-starter.json` | The starter set | Yes |
| `src/data/private/recipes-book-*.json` | Your book's recipes | **No** (git-ignored) |

The app loads the private file if it exists and works normally if it doesn't. From v1.7, recipes you type into the app (section 18) are saved in the browser instead, never in these files or in git. Book recipes are made by typing or pasting a recipe into Claude and asking it to convert to this format using existing ingredient ids, adding new ingredients to `ingredients.json` when needed.

## 9. Technical considerations

| Area | Choice | Why |
|---|---|---|
| Build tool | **Vite** | Fast, simple, standard |
| Framework | **React + TypeScript** | Claude Code knows it well; TypeScript catches mistakes in the data |
| Routing | **React Router** | One route per screen |
| App state + saving | **Zustand** with its "persist" add-on (saves to browser localStorage) | Very little code; saving happens automatically |
| Styling | **Plain CSS with CSS variables** (brand colors and fonts as variables) and CSS Modules per component | Easy to read for someone who knows HTML/CSS; maps directly to the brand kit |
| Icons | **Lucide** | Matches the "simple line icons" brand guidance |
| Tests | **Vitest** for the matching and unlock logic | The core logic must be right; tests make Claude Code's changes safe |
| Server | None | Everything runs in the browser |
| Hosting | None for v1 (localhost) | Free hosting comes with the PWA step |

**Principles for Claude Code**
- Keep the matching logic in its own plain TypeScript file, separate from screens, with tests. It takes a set of owned ingredient ids, never bottles, so bottle features can change without touching matching.
- Build in small steps, each one runnable and checked in the browser before moving on.
- Data shapes are versioned so later changes (accounts, scanning) don't break saved carts.
- Mobile-first layout, centered on desktop.

## 10. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Matching gives wrong answers | High: it's the core feature | Clear rules (section 7), a clean ingredient tree, automated tests with real examples |
| Ingredient list gets messy as book recipes are added | Medium | Claude reuses existing ids; new ingredients need a parent and category |
| Browser data cleared | Medium | Export/Import; remind to back up after big changes |
| Scope creep (scanning, home features) | High for a side project | This PRD's MVP list is the line; new ideas go to "Later" |
| Book copyright | Low while private | Private, git-ignored file; private repo |
| Learning curve with React and Claude Code | Medium | Small steps; ask Claude Code to explain each change |
| Starter recipe licensing | Low | Check source licenses; write steps in our own words |

## 11. Open questions

1. Which public sources seed the starter set, and what are their licenses?
2. Should Home's "Tonight's pick" favor favorites or be fully random?
3. How should amounts display: oz only, or an oz/ml toggle?
4. Do we need the "Low items" list in v1, or can the Home summary cover it?
5. ~~What exactly counts as "always on hand"? Is simple syrup a basic or a cart item?~~ **Answered (Oct 13, 2026):** only ice, water, sugar and salt are always on hand. Simple syrup is a cart item.

## 12. How we'll know v1 works

- Setting up a 40-item cart takes under 5 minutes.
- For 10 hand-checked test cases, Make Now and Unlock give the right answer.
- You reach for the app at your bar cart at least a few times in the first month.
- Your cart survives an export, a browser data wipe, and an import.

## 13. v1.1: First-run onboarding

A first visit lands on an empty cart with no idea what the app does. A short tour explains the three big ideas (stock your cart, see what you can make, find your next bottle) and then gets bottles onto the cart in under a minute. Mockups: [[screens/README|Screens]] (the "v1.1" section).

### User stories
| # | Story | Priority |
|---|---|---|
| O1 | As a first-time visitor, I want a short tour the first time I open the app, so I understand what it does. | Must |
| O2 | As a first-time visitor, I want to skip the tour from any screen, so it never gets in my way. | Must |
| O3 | As a first-time visitor, I want to tap the common bottles I own from a list, so my cart is set up in under a minute. | Must |
| O4 | As a first-time visitor, I want to search for anything not in the common list. | Must |
| O5 | As the owner, I want to replay the tour from Settings. | Should |
| O6 | As an existing user, I don't want to see the tour after the update. | Must |
| O7 | As the owner of a public app, I want every visitor to confirm they're 21 or older before using it. | Must |

### Screens
| # | Screen | What's on it |
|---|---|---|
| 1 | **Welcome** | Blob illustration with a coupe, "Welcome to Casa.", one line on what the app does, **Show me around**, **Skip**. No back arrow. |
| Age | **Age question** | Shown right after Welcome. "One quick question" / "Are you 21 or older?", **Yes, I'm 21 or older** and **No**. "No" shows "Sorry, Casa is for grown-ups. Come back when you're 21. We'll keep the bar warm." and no way in. No Skip and no progress dots; back arrow to Welcome. No mockup: it reuses the tour layout. |
| 2 | **Stock your cart** | Preview of two bottle rows with level chips, short explanation, **Next**. |
| 3 | **See what you can make** | Preview cards, one Ready and one Swap, short explanation of Make Now and swaps, **Next**. |
| 4 | **Find your next bottle** | Unlock preview card with the starburst badge, short explanation, **Stock my cart** (goes to screen 5) and **I'll do it later**. |
| 5 | **What's on your cart?** | "Tap everything you've got." Tap-to-pick pills in five sections (Spirits; Liqueurs & vermouth; Bitters; Juices, syrups & mixers; Wine, beer & more), a search box, an "N picked" bar ("They'll go on as Full."), **Add N bottles and start**. |

Every screen except the age question has **Skip** at the top right. The age question and screens 2 to 5 have a back arrow. Progress dots show steps 1 to 4; screen 5 is not counted. The previews on screens 2 to 4 are fixed sample content, not the user's data.

### Rules
- **Shown automatically the first time the app opens.** A saved setting `onboardingDone` (false by default) controls it.
- **Skip** on every screen and **I'll do it later** on screen 4 set `onboardingDone` and go to Home.
- **Add N bottles and start** on screen 5 adds the picks as **Full** bottles with **no names**, sets `onboardingDone` and goes to Home. Names can be added later on the Bar Cart.
- **Screen 5 pills:** grouped into five sections that each cover one or more categories (as in the mockup), about 10 common ingredients per section, with "More …" to show the rest of that section. With nothing picked, the button is disabled. A search box uses the existing accent-insensitive ingredient search. When the tour is replayed, ingredients already on the cart show as already added.
- **No bottom navigation** during onboarding.
- **Settings** gets a **Replay the tour** button.
- **Existing users skip it:** when the store version goes up, `onboardingDone` is set to true if there are already bottles or favorites.
- **Backups:** an older backup without `onboardingDone` still imports, and counts as true (someone restoring a backup isn't new).
- The mustard starburst is allowed on screen 4 because it previews Unlock.
- **Age gate:** a saved setting `ageConfirmed` (false by default). "Show me around" leads to the age question, and **Yes** saves the answer and continues to screen 2 (or to Home if the tour is already done). **No** is not saved, so a refresh asks again.
- **Nothing gets around the age question:** Skip on the welcome screen ends the tour, but every main screen and tour screens 2 to 5 send you to the age question until it's answered. Replaying the tour never asks again.
- **Everyone is asked once after the update** (store version 3 sets `ageConfirmed` to false). An imported backup counts as confirmed, since Import sits in Settings, behind the gate.

## 14. v1.2: Past bottles and mocktails

Two small additions built on data the app already keeps: the "past bottles" list saved since v1, and the `non-alcoholic` recipe tag and `alcoholic` ingredient flag that have been in the data from day one. **No data shape changes.** No mockups: both reuse existing layouts (see [[decisions|Decisions]]).

### User stories
| # | Story | Priority |
|---|---|---|
| H1 | As the owner, I want to see every bottle I've finished, with the dates, so I remember what I've had. | Must |
| H2 | As the owner, I want to put a past bottle back on my cart in one tap when I buy it again. | Should |
| N1 | As the owner, I want to filter Make Now to non-alcoholic recipes (was M6). | Must |
| N2 | As the owner, I want a small set of mocktails, so the filter has something to show. | Must |

### Screens
| Screen | What's on it |
|---|---|
| **Past bottles** (new, `/cart/past`) | Opened from a **Past bottles** link at the bottom of the Bar Cart, shown when there is at least one. Header with the count ("N past bottles") and a back arrow to the Bar Cart. Rows newest-finished first, styled like Bar Cart rows: name first, type second, then "Added Oct 3 · Finished Nov 2". Each row has an **Add again** button. A friendly empty state links back to the Bar Cart. |
| **Make Now** (changed) | A **Non-alcoholic** filter button next to the source filters. Unlike the source filters, it's always shown. |

### Rules
- **Add again** adds a new Full bottle with the same `ingredientId` and `name`, a new `id` and today's `addedAt`. The past bottle stays in the list: it's history.
- Past bottles never count toward matching (already true in v1). Remove and undo on the Bar Cart work as before.
- No deleting from history in v1.2; that can go on the Later list if wanted.
- **A recipe is non-alcoholic when it has the `non-alcoholic` tag.** A data test checks that every tagged recipe uses only ingredients with `alcoholic: false`, so the tag can't be wrong.
- The Non-alcoholic filter combines with the source filter and Allow swaps, and isn't saved (no new setting).
- **Mocktails:** about 10 starter recipes, written in our own words, with `source: { type: "starter" }` and the `non-alcoholic` tag, using existing ingredient ids where possible. Any new ingredient gets a sensible `category` and `parentId` and is listed in the step summary.
- Mocktails show everywhere recipes do (Make Now, Unlock, Favorites, Home); only the filter treats them specially.
- The filter button has a word label, never color alone. The responsible-drinking note is unchanged.

## 15. Party Mode (planned)

**Planned, not scheduled.** A host plans a drinks party: they pick a menu, the app works out what that menu still needs, and friends open a browser link to say what they'll bring. Everyone sees which drinks will be possible, and the host can print the menu on A4. It's the first feature that needs a server; the rest of the app stays offline-first. Guests join with a name and a 21+ checkbox, no account, and never see the host's cart, levels or bottle names. Matching is unchanged: the party runs the existing logic on the host's chosen ingredients plus guest claims. Book recipes are left out of party menus.

Full design, screens, rules, data model and roadmap steps: [[party-mode|Party Mode]].

### User stories
| # | Story | Priority |
|---|---|---|
| P1 | As a host, I want to create a party with a name and date and get a link to share. | Must |
| P2 | As a host, I want to pick drinks from templates or the full catalog for my menu. | Must |
| P3 | As a host, I want to see which menu drinks I can already make, and what the rest still need. | Must |
| P4 | As a host, I want to ask guests for the missing items, or mark the ones I'll get myself. | Must |
| P5 | As a guest, I want to open a link, enter my name and see what the host needs. | Must |
| P6 | As a guest, I want to say "I'll bring this", or add something else I'm bringing. | Must |
| P7 | As a host, I want to see who is bringing what, and remove a claim if needed. | Must |
| P8 | As a host, I want to finalize the menu and print it on A4 in color or black and white. | Should |
| P9 | As a guest, I want to see the menu and which drinks are ready or "coming once X arrives". | Should |
| P10 | As a host, I want a copyable shopping list for what I'm getting. | Should |
| P11 | As a user, I want clear messages when I'm offline, a link is wrong, or the party has ended. | Must |

## 16. v1.5: Recipe Book and drink lists

Two ways to see recipes beyond "what can I make tonight": a **Recipe Book** with every recipe in the app, and **drink lists**, your own named lists of recipes, like playlists in a music app ("Summer patio", "Date night"). Everything stays offline. Drink lists are a **new data shape**, so the store and backup versions go up to 5. Screens follow the mockups in [[screens/README|Screens]] (`recipes-all.html`, `recipes-favorites.html`, `list.html`, `list-edit.html`, `list-delete.html`, `save-to-list.html`; roadmap step 13.1).

### User stories
| # | Story | Priority |
|---|---|---|
| B1 | As the owner, I want to browse every recipe in the app, whether or not I can make it. | Must |
| B2 | As the owner, I want to search the Recipe Book by recipe name or ingredient. | Must |
| B3 | As the owner, I want to filter the Recipe Book by source, base spirit and "Can make now" (was M5). | Should |
| B4 | As the owner, I want each Recipe Book card marked Ready, Swap or Missing, so I know where I stand. | Must |
| L1 | As the owner, I want to save a recipe to one or more named lists. | Must |
| L2 | As the owner, I want to make a new list while saving a recipe. | Must |
| L3 | As the owner, I want to open a list and see which drinks are ready to make and which are missing something. | Must |
| L4 | As the owner, I want to put the drinks in a list in my own order. | Should |
| L5 | As the owner, I want to rename and delete a list. | Must |

### Navigation
- **The Favorites tab becomes Recipes** (book icon), in the same spot. Bar Cart, Make Now, Home and Unlock don't change.
- The Recipes screen has two switch buttons at the top: **All** (the Recipe Book) and **Saved**. It opens on All. ("Saved" replaced "Favorites" on November 30, 2026, so lists are easy to find.)
- **Saved** is one card of lists: **Favorites** pinned first, then your drink lists, then **New list**.
- Favorites keeps working as before (the heart, the Ready / Missing split) and opens like a list. It is **not** a drink list in the data: it can't be renamed, reordered or deleted, and the two stay separate.
- Links that went to Favorites (for example on Home) now open the Favorites page.

### Screens
| Screen | What's on it |
|---|---|
| **Recipes: All** (the Recipe Book) | Count header ("70 recipes · you can make 14"), search ("Search by name or ingredient"), filter buttons: **Can make now** and source (only when book recipes exist, like Make Now) on one row, base spirits on a second row that scrolls sideways. Every recipe as a card, A to Z, marked **Ready**, **Swap** or **Missing** with icon and word. Each card has a **Save to list** button and the heart. Tapping a card opens the recipe page. When nothing matches: a friendly message and a **Clear search and filters** button. |
| **Recipes: Saved** | Header line "5 favorites · 2 lists", then one card: **Favorites** (with a heart) pinned first, one row per drink list, each with "N drinks · N ready" and a chevron, then **New list** (asks for the name in the card, then opens the new list). With no lists of your own: "No lists of your own yet. Make one for date night, the patio, whatever you like." |
| **Favorites page** | Laid out like a list page: "‹ Saved", the title Favorites, "N drinks · N ready to make", then Ready to make / Missing something, newest saved first. No Edit: the heart adds and removes. |
| **List page** (new) | "‹ Saved", list name, its description (if any), the Ready to make / Missing something split. **Edit** shows a list name field (that's how you rename), an optional description box, numbered drinks with up and down arrows and a remove button, and **Delete list**; **Done** ends editing. |
| **Delete list** (confirm sheet, new) | "Delete Date night?", "The drinks stay in the app", a rust **Delete list** and an outlined **Keep it**. |
| **Save to list sheet** (new) | Opened from a **Save to list** button on the recipe page (next to the heart) and on cards. A checkbox row per list (ticked if the drink is already in it) and a **New list** row with a name field. |

### Rules
- **The Recipe Book shows every loaded recipe:** starter, mocktails and book recipes. Book recipes still live only in `src/data/private/`, and the screen works when there are none.
- **Ready / Swap / Missing** use the existing `matchRecipe` and the **Allow swaps** setting, exactly like Make Now. No matching rule changes.
- **Search** matches the recipe name and its ingredient names, accent-insensitive like ingredient search.
- **Base spirit** is worked out, not stored: the family top (Gin, Rum, Whiskey, Tequila, Mezcal, ...) of the recipe's required spirit ingredients. A recipe with two spirits shows under both. Recipes with no spirit (mocktails, liqueur drinks) go under **Other**. Only families that have recipes get a button.
- Filters combine (Can make now + Rum) and aren't saved (no new setting).
- **Drink lists:** a list has a name (required, up to 40 characters, trimmed), an optional description (up to 120 characters, trimmed, set in Edit and shown under the title) and keeps drinks in your order; new drinks go to the bottom. A drink can be in many lists, but only once per list. Two lists can share a name.
- **Reordering uses up and down arrow buttons** in Edit mode, not drag-and-drop: no new package, and it works with a keyboard and on a phone.
- **Delete list** asks first ("Delete Summer patio? The drinks stay in the app."). Removing a drink from a list doesn't ask; an undo bar shows, like on the Bar Cart.
- A list that points to a recipe no longer in the app (for example a book file removed from `src/data/private/`) skips it quietly. The id stays saved, so the drink comes back if the recipe does.
- **Data change:** a new saved `lists` field (see section 8). Store version 5 and backup version 5, with migrations: old saves and backup files start with no lists. Import checks every list field like the rest of the backup.
- Lists only hold recipes from the app. Your own recipes and list colors are on the Later list; turning a list into a party menu is on the Maybe list.

## 17. v1.6: Small wins

Three small additions on top of data the app already keeps or nearly keeps: a screen for the **I made this** log (saved since v1.4), a **color for each drink list**, and **Fill rise in the recipe's own glass**. Everything stays offline. One optional field is added (a list's color), so there's **no store or backup version change**. Screens follow one preview page in [[screens/README|Screens]] (roadmap step 14.1).

### User stories
| # | Story | Priority |
|---|---|---|
| D1 | As the owner, I want to see the drinks I've made, newest first, grouped by day. | Must |
| D2 | As the owner, I want to remove an entry I logged by mistake, with Undo. | Must |
| D3 | As the owner, I want a Home card that tells me how many drinks I've made and opens the log. | Must |
| C1 | As the owner, I want to give a drink list one of the brand colors, so my lists feel like mine. | Should |
| G1 | As the owner, I want the I made this glass to be the recipe's own glass (coupe, highball, ...). | Should |

### Screens
| Screen | What's on it |
|---|---|
| **Home** (changed) | A new card: "You've made **12** drinks", tapping through to Drinks I've made. With nothing logged: "Tap I made this on any recipe." |
| **Drinks I've made** (new) | Back to Home, the title, "12 drinks made". Day headings, newest first: "Today", "Yesterday", then dates ("Nov 28"). Each entry: the drink's glass, name (taps through to the recipe) and the time, plus a remove button. Removing shows the undo bar. An entry whose recipe is no longer in the app is skipped quietly, like lists. With nothing logged: a friendly line that points to Make Now. |
| **List page, Edit** (changed) | A **Color** row: "None" plus five labeled swatches (Amber, Mustard, Avocado, Teal, Rust), as a radio group. Saved with Done, like the name and description. |
| **List page** (changed) | The header blob takes the list's color. No color: today's look. |
| **Save to list sheet** (changed) | A small dot in the list's color next to each list name (no dot when it has none). |
| **Recipe page, I made this** (changed) | Fill rise draws the recipe's glass: rocks, coupe, highball (also collins), flute, martini or mug. "Other" uses the rocks glass. |

### Rules
- **The made-drinks log never changes bottle levels** (as in v1.4). Removing an entry only removes that tap.
- **Days follow the device's own clock and time zone.** "Today" and "Yesterday" are worked out in `src/logic/`, with tests.
- **List color is decoration only:** the name always says which list it is, so color never carries meaning on its own (brand kit). Amber and Mustard are only ever fills, never text.
- **Data:** a drink list gets an optional `color` (`amber`, `mustard`, `avocado`, `teal` or `rust`). Lists without one look as before. Import accepts a list without a color, or with one of the five; anything else rejects the file, like other bad list data. No version change: older saves and files simply have no colors.
- **Fill rise keeps its timing and reduce-motion rules** ([[motion|Motion guide]]); only the glass shape changes.
- Not in v1.6: a dot on the Saved rows, counts per drink ("made 5 times"), and editing an entry's time.

## 18. v1.7: Add my own recipe

Write your own recipes in the app: your own drinks ("My recipe"), or recipes from a book you own, typed in once with the page number. They're saved in the browser and in backup files, in the same recipe format as the starter set, so **matching, Unlock, swaps, favorites, lists and I made this all work with them unchanged**. Everything stays offline. This is a **new data shape**, so the store and backup versions go up to 6. Screens follow new mockups (roadmap step 15.1).

### User stories
| # | Story | Priority |
|---|---|---|
| A1 | As the owner, I want to add my own recipe with a name, glass, method, ingredients and steps. | Must |
| A2 | As the owner, I want to pick ingredients by searching the app's ingredient list, with an amount and unit, and mark them optional or garnish. | Must |
| A3 | As the owner, I want to say a recipe comes from one of my books, with the page, and add a new book while I'm at it. | Must |
| A4 | As the owner, I want my recipes to show everywhere recipes do (Make Now, Recipe Book, Unlock, Favorites, lists). | Must |
| A5 | As the owner, I want to edit my recipe later. | Must |
| A6 | As the owner, I want to delete my recipe, after a confirmation. | Must |
| A7 | As the owner, I want to filter the Recipe Book to My recipes or one of my books. | Should |

### Screens
| Screen | What's on it |
|---|---|
| **Recipes: All** (changed) | An **Add recipe** button. The source filter row gains **My recipes** and one button per book you've added (source buttons now show whenever there's more than one source). |
| **Recipe form** (new; add and edit) | Name. Glass and method (pick from the app's lists). **Source:** My recipe, one of your books (with a page number), or **New book** (title and author). **Ingredients:** one row each with the ingredient (search picker), amount, unit, and Optional / Garnish ticks; add and remove rows. **Steps:** one box per step; add and remove. **Save recipe** and **Cancel**. Clear messages next to anything missing. |
| **Ingredient picker** (new sheet) | The Add items search: accent-insensitive, the same list. Tapping a result fills the row. |
| **Your recipe's page** (changed) | Everything a recipe page has, plus **Edit** (opens the form) and **Delete recipe**. Source tag: "My recipe" or "From *[book]*, p. 42". |
| **Delete recipe** (confirm sheet) | "Delete *[name]*? It comes off your favorites and lists." **Delete recipe** and **Keep it**. |

### Rules
- **Ingredients come only from the app's ingredient list** (`ingredients.json`), so every matching rule keeps working. Your own ingredients are on the Later list.
- **Required:** a name (up to 60 characters, trimmed), at least one ingredient with an amount above 0 and a unit, and at least one step. A book recipe needs a page number (1 or more). Glass and method default to the most common (rocks, built).
- **Amounts:** whole numbers, decimals and simple fractions are all fine ("2", "0.5", "½", "1½", "1 1/2"); they're saved as numbers and shown the usual way ("1½ oz"). With the unit **top**, there's no amount box: it's saved as 1 and shown as "Top", like the starter set.
- **Non-alcoholic is automatic:** a recipe whose ingredients are all non-alcoholic gets the `non-alcoholic` tag, so the Make Now filter and the existing data rule just work. No other tags in the form.
- **"Any of this family"** (matching rule 4) isn't in the form; it's on the Later list.
- **Sources:** `{ type: "mine" }` for My recipe; a book recipe uses the existing `{ type: "book", title, author, page }`, so the source tag, filters and the data check work as they do for private book files. Your books are remembered in a small list for the form's picker.
- **Copyright:** book recipes you type in live only in your browser and your backup files, never in git (like `src/data/private/`). Never use them as examples in docs or tests.
- **Ids:** your recipes get ids starting with `mine-`, so they can never clash with starter or book recipes.
- **Editing** keeps the id, so favorites, lists and the made-drinks log keep pointing to it.
- **Deleting** asks first, then takes the recipe off your favorites and lists. The made-drinks log keeps its entries (it's history) and hides them, like a removed book recipe.
- **Data change:** new saved fields `myRecipes` (recipes) and `books` (id, title, author). Store version 6 and backup version 6, with migrations: older saves and files start with none. Import checks every recipe as strictly as the existing recipe data test (unique ids, known ingredient ids, valid glass, method and units, a full source) and every book.
- Not in v1.7 (Later list): your own ingredients, "any of this family" in the form, editing or deleting a book, photos, and seasonal recipes.
