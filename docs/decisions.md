---
aliases: [Decision Log]
tags: [casa, decisions]
---
# Decision log

[[Home]] · [[prd|PRD]] · [[ideas|Ideas]]

Key product and technical decisions, newest at the bottom. Each one says what was decided and why. The [[prd|PRD]] holds the full detail; this log is the quick history.

## October 12, 2026: planning
- **Purpose:** a hobby and learning project and possible portfolio piece, not a business. Success means I use it at home; friends trying it is a bonus.
- **Audience:** me and friends first, beginners maybe later.
- **Core v1 features:** bar cart, "what can I make now," favorites, and "one more ingredient unlocks X." Unlock is the differentiator and the logic is close to Make Now, so it went into v1.
- **Matching is "smart":** generic substitutions allowed and garnishes ignored. Strict matching feels broken in practice.
- **Adding items is manual search for v1.** Barcode and photo scanning come later. Photo recognition is the riskiest part, and manual search is the base scanning would need anyway.
- **Quantities use Full / Half / Low / Empty, not milliliters.** Nobody logs every pour.
- **Recipes come from a curated starter set** with consistent ingredient names, seeded from public sources. A small clean dataset beats a big messy one.
- **Recipes from my cocktail book are tagged by source.** They stay in a private, git-ignored file because of copyright. Starting with one book, favorites first. Claude formats them; an in-app recipe form comes later.
- **Platform:** a web app on localhost. PWA, hosting and phone install come later.
- **No accounts:** data stays in the browser, with Export / Import as the backup.
- **Budget $0, about an hour a day, no deadline.**
- **Stack:** Vite + React + TypeScript, Zustand, plain CSS with variables, Vitest. It's the mainstream setup Claude Code knows best.
- **Brand: "Atomic Garden."** Mid-century, warm amber, light mode, Righteous and DM Sans fonts, a friendly-host voice. No tiki.
- **Alcohol:** a responsible-drinking note, and a non-alcoholic tag in the data from day one. No age gate while the app is private; it's required before any public launch.
- **Navigation:** four tabs plus a round Home button in the center, from my sketch.
- **Substitutions:** specific beats general (a recipe asking for white rum needs white rum), with an "Allow swaps" override.
- **Low bottles count as owned. Empty bottles don't.**

## October 13, 2026: ingredients and screens
- **`noSwap` flag** on ingredients that look like siblings but aren't interchangeable: sweet, dry and blanc vermouth, the sherries, spiced rum, blue curaçao.
- **noSwap does not block "any of this family".** When a recipe itself says "any vermouth," that wins.
- **Ingredient family fixes:** Campari and Aperol got their own "aperitivo bitter" family so Fernet can't stand in for Campari. Cachaça and genever are now their own families.
- **Only ice, water, sugar and salt are "always on hand."** Simple syrup is a cart item.
- **Screen mockups made** before building, since changing a mockup is cheaper than changing code.
- **The Home button sits level with the other tabs,** not raised.
- **The cart is a list of bottles, not ingredients.** I can own two blanco tequilas, each with an optional name like "Jose Cuervo Especial Silver." Recipes still match on the type.
- **Removed bottles go to "past bottles" with a date** instead of being deleted, so a history feature later loses nothing.
- **Bar Cart sections collapse, and spirits group by family,** so big collections stay organized.
- **Matching takes a set of owned ingredient ids, never bottles,** so bottle features can change without touching matching.

## By October 25, 2026: during the build
- **Tequila and mezcal are separate families,** and the "agave spirit" parent was removed.
- **The PRD gained a "Maybe" list** for ideas to weigh, starting with smarter Unlock counting.
- **The screen mockups were added to `docs/screens/`** so Claude Code can match them.
- **The `docs` folder became an Obsidian vault,** with a [[Home]] page, this log and an [[ideas]] inbox.

## October 25, 2026: Bar Cart matches its mockup
- **Differences fixed** (layout, copy, chip text "Low · refill", first spirit family open, mustard blob); see step 3.6.
- **Kept ours on purpose:** "Running low" sits next to "All" (roadmap 3.5); Tequila and mezcal stay separate families; Liqueurs and Vermouth stay separate sections.

## October 25, 2026: recipe page
- **Steps heading is "Recipe", not "Method"** (the mockup says Method). The "Shaken · Coupe" line still names the technique.

## October 25, 2026: Home
- **"Tonight's pick" on Home is fully random** among the cocktails you can make (not weighted toward favorites). Closes PRD open question 2.

## October 30, 2026: starter set
- **Starter set grown to 60 classics with no new ingredients.** Bramble (needs crème de mûre) and Painkiller (trademarked name) were left out. Recipes use general ingredient ids where the drink allows it, so more of them match a real cart.
- **Egg-white sours use `egg-white-foamer`** (the family top), so aquafaba counts too.

## October 30, 2026: copy and empty states (step 7.1)
- **Settings gets a mustard header shape**, the same one as Bar Cart. It has no mockup, and mustard is the calmest of the brand fills. Every screen's shape now comes from one shared `HeaderBlob` component.
- **Home hides the counts while the cart is empty.** "You can make 0" and "All stocked up" read wrong before any bottles are added, so a first visit sees only the welcome and the link to the Bar Cart.

## October 30, 2026: public portfolio release
- **Free hosting moved up from the Later list.** The app is deployed to GitHub Pages by a GitHub Actions workflow (tests, then build), so recruiters can try it without installing anything. The build only ever has the starter set, since book recipes are git-ignored. PWA and phone install stay on the Later list.
- **A "Try a sample cart" button on the empty Bar Cart** fills the cart with 17 demo bottles (`src/data/sampleCart.ts`), so a visitor sees results in one tap. It shows every level, and sweet vermouth is Empty so Unlock has a clear top suggestion.
- **MIT license**, the usual choice for a portfolio project.
- **CLAUDE.md is no longer published.** It stays on this computer for Claude Code, but it's git-ignored. Older commits still contain it.

## November 1, 2026: v1.1 onboarding
- **First-run onboarding is v1.1**, the first step after v1. Rules in PRD section 13, build steps in roadmap Phase 8.
- **Screen 5 uses tap-to-pick pills with no bottle names**, to keep first setup under a minute. Picks go on as Full; names and levels can be changed later on the Bar Cart.
- **Existing users skip it.** The store migration sets `onboardingDone` to true when there are already bottles or favorites, and older backups import as done.
- **Screen 5 groups categories into five sections** (Spirits; Liqueurs & vermouth; Bitters; Juices, syrups & mixers; Wine, beer & more), following the mockup instead of one section per category: five short lists are quicker to scan. The groups and their common picks live in `src/logic/onboarding.ts`.

## November 1, 2026: onboarding mockup check (step 8.3)
- **Kept on purpose:** screen 2 uses the real `LevelChip` (bolder than the mockup) so the preview looks like the Bar Cart; pills use full ingredient names ("Maraschino liqueur"); screen 5 shows 10 common picks per section; the screen 1 heading uses the shared 32px size (mockup 34px); screen 5 adds "Nothing picked yet." with a disabled button and a no-results message, which the mockup does not show.
- **"Replay the tour" lives in the Settings About card** (Settings has no mockup). It keeps `onboardingDone` true, so leaving the replay halfway never traps you in the tour.

## November 1, 2026: age gate
- **An age question ("Are you 21 or older?") now comes right after the welcome screen**, because the app is public on GitHub Pages and the PRD made a gate a must before any public launch. It replaces the earlier rule that a gate would come before onboarding: the welcome screen says what the app is first, then asks.
- **21, the US drinking age.**
- **Nothing gets around it:** Skip on the welcome screen still leads to the question before Home, and direct links to any screen are sent there first. "No" isn't saved, which is normal for a self-declared gate.
- **Everyone is asked once,** including carts saved before the update. There are no outside users yet, so the extra tap only costs the owner.
- **No mockup.** The screen reuses the tour layout and brand styles, with an outlined "No" button the same size as "Yes".

## November 16, 2026: v1.2 plan
- **v1.2 combines bottle history and the non-alcoholic filter with mocktails** (Later items 3 and 5), because both are small and built on data the app already keeps (`pastBottles`, the `non-alcoholic` tag and the `alcoholic` flag). No data shape changes.
- **Non-alcoholic means the recipe has the tag**, as the PRD data section already said. A data test makes sure tagged recipes use no alcoholic ingredients.
- **No mockups for v1.2.** The Past bottles screen reuses the Bar Cart row style and the filter reuses the Make Now filter buttons.
- **Smarter Unlock counting moves from Maybe to the Later list, next after v1.2**, because it gives better buying advice than today's count.

## November 16, 2026: v1.2 brand check (step 9.3)
- **The Non-alcoholic button is teal**, like every other filter, with a check mark when it's on. Avocado is kept for "you can make this," so the button can't be mistaken for a status.
- **"Add again" on Past bottles keeps a Walnut outline**, not the brand kit's teal for secondary buttons, to match "Try a sample cart" and the age question's "No," which already use it.
- **Make Now says "drinks" instead of "cocktails" while the Non-alcoholic filter is on.**

## November 16, 2026: smarter Unlock counting (v1.3)
- **Unlock tests every bottle you don't have** instead of crediting the ingredient a recipe names, so one bottle of London dry gin counts for "gin" recipes too. This gives truer "+N" numbers and better buying advice.
- **Near-identical bottles are handled by hiding repeats**, not by grouping cards by family: a suggestion is hidden when one ranked above it already unlocks all its recipes. It keeps the Unlock screen and "I bought it" exactly as they are. Grouping by family stays an option if repeats still crowd the list.
- **On a tie, the more general ingredient wins** ("gin" before "London dry gin"), because "any gin" is the easier thing to buy.
- **Changed in step 10.1, after trying it on the sample cart:** ties first go to the bottle that needs fewer swaps as a stand-in, and general-first only applies inside a family. Without that, Unlock suggested "any amaro" for a Paper Plane instead of Amaro Nonino, and every family top crowded out specific bottles like dry vermouth and cognac.

## November 16, 2026: v1.3 release check (step 10.2)
- **Checked on the sample cart only.** The before-and-after comparison on my own cart was skipped by choice; the sample cart, with swaps off and on, already showed the tie-rule problems that step 10.1 fixed.

## November 17, 2026: motion planned (v1.4)
- **Motion is warm and a little bouncy, never flashy** ([[motion|Motion guide]]). It's for moments of doing or reward only, so the app feels alive without slowing anyone down.
- **Only rewards and button releases get a springy overshoot.** Everything else eases calmly, so the bounce stays special.
- **We follow the device's reduce-motion setting, with no switch in Settings.** The device setting already says what the person wants; a second switch would be one more thing to explain.
- **Sound is left out for now.** If it comes back, it's off by default with its own Settings switch, separate from reduce motion.

## November 17, 2026: Party Mode planned
- **Party Mode is menu first:** the host picks drinks, and the app works out what is still needed.
- **Guests join by browser link with a name only and a 21+ checkbox.** Accounts and the installed app come later.
- **Guests see ingredient names only,** never levels, bottle names, the host's cart or name.
- **Guests see every menu drink,** with the unready ones marked "Coming once X arrives". This replaced an earlier plan to hide them.
- **Menus are live while planning and lock on Finalize.** The link expires 7 days after the party date and the data is deleted.
- **Book recipes are excluded from party menus** because they are private.
- **The printed menu is A4,** in color and in a simplified black-and-white version.
- **The party reuses the existing matching logic** with the host's chosen ingredients plus guest claims. There are no new matching rules.
- **The unlock count-and-burst plays once per open,** and again after adding a bottle that opens new recipes.

## November 18, 2026: motion tokens (step M.1)
- **Each `--motion-*` token holds a time and a curve together** (for example `90ms var(--ease-out)`), so a screen can write `transition: transform var(--motion-press)`. If a property ever needs only the time, split the token then.
- **The tokens live in `src/styles/global.css`** next to the brand tokens; the reduce-motion helper is `prefersReducedMotion` in `src/logic/motion.ts`, for animations driven by code. CSS animations use `@media (prefers-reduced-motion: reduce)` instead.

## November 18, 2026: Squish on buttons (step M.2)
- **The Search / Browse switch and the onboarding pick pills stay still.** They look like pills but work like chips you turn on and off.
- **With reduce motion, a pressed button gets a light walnut tint** laid over its own color instead of a darken filter, so outline buttons with no fill still show the press.
- **Buttons opt in with `composes: squish from global;`** in their own CSS Module, so the rule lives once in `src/styles/global.css` and no `.tsx` files changed.

## November 18, 2026: bottle drawing (step M.3)
- **Bar Cart rows show a bottle drawing left of the level chip,** although `docs/screens/bar-cart.html` has none: the motion guide and roadmap are newer and ask for it. The rest of the row matches the mockup.
- **The liquid is always Amber** and the drawing is hidden from screen readers; the level word on the chip carries the status.
- **Levels fill to Full 100%, Half 50%, Low 18%, Empty 0% of the body,** stretched from the bottom with `scaleY` so the change is smooth.

## November 18, 2026: I made this (step M.4)
- **Each tap saves one made drink: `{ recipeId, madeAt }`,** in a new `madeDrinks` list. Making a drink twice logs it twice. Bottle levels never change, because the app cannot know how much was poured.
- **Store version 3 to 4 and backup version 3 to 4.** Old saves and old backup files start with an empty list. A version 4 file with a broken entry is refused, like bottles and favorites.
- **The button shows on every recipe page,** even when something is missing: you may have made it your own way.
- **After a tap, the glass stays full until you leave the page;** coming back shows the button again, so a second round can be logged.
- **The recipe page mockup has no I made this button;** the PRD (Later #12) and the motion guide ask for one, so it sits at the bottom, under the steps.
- **No screen shows the log yet.** Suggested for the PRD Later list: "Drinks I've made".

## November 18, 2026: where Count and burst plays (step M.5)
- **Only on the Unlock screen, on the top suggestion's badge:** once each time the screen opens, and again after **I bought it** (for the new top suggestion). Opening or closing a card does not replay it.
- **Not after Add items on the Bar Cart,** although the motion guide listed it: the brand kit keeps the starburst on Unlock suggestions only. The motion guide row is marked as dropped.
- **Reduce motion uses the `prefersReducedMotion` helper** to skip the count-up; CSS turns off the pop and the shapes and fades the badge in over 200 ms.

## November 18, 2026: v1.4 check (step M.6)
- **The tab highlight fade (150 ms, from before v1.4) is kept,** although the motion guide says tabs do not animate: it is barely noticeable and helps show which tab you tapped. It is off with reduce motion.
- **Reduce motion now switches off every transition** with one rule in `src/styles/global.css`, including the older switch knob, chevrons and tab fade.
- **The page never scrolls sideways** (`overflow-x: clip` on `body`), so the Unlock burst can fly past the screen edge without moving the page.
- **Two follow-ups from v1.4 go on the PRD Later list:** a Drinks I've made screen for the log, and Fill rise in the recipe's own glass.

## November 30, 2026: v1.5 Recipe Book and drink lists (step 13.0)
- **The Favorites tab becomes Recipes,** with All (the Recipe Book) and Favorites inside: the bottom bar has no free spot, and both are ways to look at recipes. Favorites is one tap further away.
- **Favorites stays separate from drink lists:** the heart and saved favorites don't change, so no favorites data needs moving. My lists sits under Favorites.
- **Drink lists are a new saved field (`lists`):** store and backup version 5, old saves and files start with no lists.
- **Reordering uses up and down buttons, not drag-and-drop:** no new package, and it works with a keyboard and on a phone.
- **Base spirit is worked out from the recipe's spirits, not stored,** so the recipe files don't change.
- **Left out of v1.5 (on the PRD Later list):** a color per list, and your own recipes in lists (needs "Add my own recipe"). "A list becomes a party menu" stays on the Maybe list.
- **Mockups come first (step 13.1),** like v1 and v1.1.

## November 30, 2026: v1.5 mockups (step 13.1)
- **Rename happens in Edit mode, with a list name field,** instead of a separate Rename button: one less step.
- **The Recipe Book header shows "70 recipes · you can make 14",** and the base spirit buttons sit on one row that scrolls sideways, so the recipes start higher up.
- **Two screens added that the rules called for:** "nothing found" with a Clear search and filters button, and a Delete list confirm sheet.
- **My lists stays under Favorites,** as planned. If a long Favorites list makes the lists hard to reach, revisit in step 13.6.

## November 30, 2026: drink lists in the store (step 13.3)
- **Store version 5 and backup version 5** add `lists`. Older saves and backup files start with no lists, so nothing anyone has saved changes.
- **A bad list rejects the whole backup file,** the same as a bad bottle: import never half-works.
- **A drink repeated in a list inside a backup file is kept once,** instead of rejecting the file: it's harmless to fix.
- **Undo puts a removed drink back in its old spot** by passing its position to `addToList`, so no extra "removed drinks" data is saved.

## November 30, 2026: My lists and the list page (step 13.5)
- **New list on Favorites asks for the name right in the My lists card,** then opens the new, empty list. The mockups didn't draw this step; it's the smallest way to do it.
- **The Bar Cart's undo bar is now a shared `UndoBar` component,** used by the Bar Cart and the list page. It looks and works the same.
- **Renaming saves when you tap Done;** a blank name keeps the old one.

## November 30, 2026: v1.5 check (step 13.6)
- **Kept differences from the mockups:** the list page back link says "‹ Favorites" like the recipe page's "‹ Make Now" (the mockup has an arrow only); the Save to list sheet's Done is the app's usual amber button with walnut text (the mockup has deep amber); the undo bar keeps the Bar Cart's pill shape; the Recipe Book has an All source button, as on Make Now.
- **Focus goes back to the button that opened a sheet** when the sheet closes, on every sheet (Add items, bottle, Save to list, Delete list, import). Before, it jumped to the top of the page, so keyboard and screen reader users lost their place. One shared `useSheet` hook does it.
- **The Delete list sheet focuses Keep it first,** so pressing Enter right away doesn't delete a list.
- **Settings mentions lists:** the import confirmation counts them, and the About text lists them with what stays in the browser.
- **My lists stays under Favorites** for v1.5, as planned.

## November 30, 2026: Saved, pinned Favorites and list descriptions (during step 13.6)
- **The Recipes switch says All / Saved,** not All / Favorites: with lists tucked under Favorites they were hard to find.
- **Saved shows Favorites as a pinned list,** first in one card with your drink lists. The hearted drinks open on their own Favorites page. Favorites stays separate data (no migration): it only looks like a list, and can't be renamed, reordered or deleted. This replaces "My lists stays under Favorites" above.
- **Lists get an optional description** (up to 120 characters), set in Edit and shown under the title. The store action `renameList` became `updateList`.
- **No new store or backup version for the description:** it's optional and v1.5 isn't released, so lists without one load as before.
- **Old addresses still work:** `/favorites` and `/recipes/favorites` go to the Favorites page.

## November 30, 2026: iPhone fixes (during step 13.6)
- **Long name lists show two names, then "+N more"** ("Needs bourbon, cinnamon schnapps +2 more"), never a plain CSS ellipsis, because the count matters. One rule in `summarizeNames` (`src/logic/recipeDisplay.ts`), used for "Needs …" and "Swap: …" on recipe cards (Recipe Book, Saved lists, Favorites, Make Now; **cards keep one name**, "Needs cinnamon schnapps +2 more", so cards in a list stay a similar height), Home's running-low bottles, Unlock's recipe names, the Bar Cart's closed-family preview and Add items' "You have 3: …". The recipe page still lists every ingredient. It replaces the old "A, B, and 3 more" wording.
- **Recipe cards show a short source:** "Book, p. 13" instead of "From [book title], p. 13", so a long book title doesn't add a line. Starter recipes keep "Casa starter set". The recipe page still shows the full source.
- **Both Recipe Book filter rows scroll sideways,** one line each with the same chips and spacing, instead of the source row wrapping. The list starts at the same height whatever a book's title is; a chip cut off at the edge shows there's more.
- **The Add items search box no longer focuses itself.** On iPhone that opened the keyboard straight away and squashed the sheet. You tap the box to type.
- **Sheets fit the iPhone screen:** every sheet uses `85dvh` (with an `85vh` fallback) and its body scrolls inside it. Only the two sheets with long lists (Add items, Save to list) get a height floor (`.tall`), so short confirm sheets don't show a big empty gap.
- **The active tab's amber fill stays:** the brand kit says Amber is for "active tab backgrounds (with Walnut text)". The mockups show Deep Amber bold text instead; the code follows the brand kit, as it has since step 1.1.

## November 30, 2026: v1.6 small wins (step 14.0)
- **v1.6 takes three items from the PRD Later list:** Drinks I've made (#14), a color for each drink list (#16) and Fill rise in the recipe's own glass (#15). Small, offline, and built on data the app already keeps.
- **Drinks I've made opens from a Home card,** not from Saved or Settings: it's a little "look what you've done" moment, and Home is where those live.
- **The log groups by day and lets you remove an entry, with Undo,** to fix an accidental tap. No per-drink counts in v1.6.
- **List colors show on the list page's header blob and as dots in the Save to list sheet,** not on the Saved rows. The palette is the five Atomic Garden accents (Amber, Mustard, Avocado, Teal, Rust); color is never the only way to tell lists apart.
- **No version change:** the list color is optional, like the description, so older saves and backup files load as before.
- **"Other" glasses fill as a rocks glass;** highball and collins share one drawing.
- **One preview page instead of a full mockup set (step 14.1):** the changes are small and mostly reuse v1.5 layouts.

## November 30, 2026: Home order (during step 14.2)
- **Tonight's pick moved up, right under "You can make N cocktails tonight",** above the running-low, favorites and drinks-made cards. The two "what to drink tonight" pieces now sit together. The Home mockup (`docs/screens/home.html`) shows the pick at the bottom; this is a kept difference.

## November 30, 2026: v1.6 check (step 14.5)
- **Days from another year show the year** ("Nov 28, 2025") on Drinks I've made, so the same date in two years never merges into one day. Found in the check; fixed with a test.
- **Kept differences from the preview:** the list page blob previews the color you're picking in Edit, before Done; the color swatches are 32px (the preview has 28px) so they're easier to tap; Tonight's pick sits above the small Home cards (logged in 14.2); the made-drinks card is hidden while the cart is empty, like the other Home counts (step 7.1).
- **No phone check before the release** this time; the keyboard and screen reader check on a real phone (open since 13.4) still stands.

## November 30, 2026: v1.7 Add my own recipe (step 15.0)
- **Your recipes use the same format as the starter set,** saved in the browser (`myRecipes`), so matching, Unlock, swaps, favorites, lists and I made this need no changes.
- **Two kinds of source: "My recipe" (`{ type: "mine" }`) and your books,** which reuse the existing book source with a page. A book is added once, in the form, and remembered in a small `books` list. Editing or deleting a book is on the Later list.
- **Book recipes typed into the app stay in the browser and backup files only,** never in git, like `src/data/private/`.
- **Ingredients come only from the existing list,** with the same search as Add items. Your own ingredients would need a category and family to match properly, so they're on the Later list. So is "any of this family" in the form.
- **Non-alcoholic is tagged automatically** when every ingredient is non-alcoholic, so the filter works without a tag field.
- **Edit and delete:** editing keeps the id, so favorites, lists and the log still find the recipe. Deleting asks first and takes it off favorites and lists; the made-drinks log keeps its entries and hides them.
- **Store and backup version 6,** with migrations: older saves and files start with no recipes or books of your own.
- **Full mockups first (step 15.1):** the form is the biggest new screen since v1.

## November 30, 2026: the recipe form (step 15.3)
- **The ingredient picker includes ice, water, sugar and salt.** Add items leaves them out (you never buy them), but starter recipes use them, so your recipes can too.
- **Messages show only after the first Save,** then update as you fix things. The message at the top gets focus so screen readers announce it; each field's message is linked to its field.
- **Save and Cancel stay fixed just above the bottom bar,** so they're never scrolled away on a long recipe.
- **The form can never make a recipe a backup would reject:** it runs the same `cleanMyRecipe` check as import before saving.
- **Amounts are rounded to two decimals** ("1/3" becomes 0.33), which is plenty for a drink.
- **The only ingredient row and the only step can't be removed** (their remove buttons are disabled), so the form never ends up empty.

## November 30, 2026: edit, delete and the source filters (step 15.4)
- **Edit uses the same form** at `/recipes/edit/:id`, filled by `formFromRecipe`. Amounts come back the way the page shows them ("1½"), and a test proves saving again gives the same recipe. A book that isn't in your list (from an imported backup) comes back as a new book.
- **Edit and Delete show only on recipes whose id starts with `mine-`,** so your book recipes can be edited too, and the starter set and book files never can.
- **After Delete, Recipes → All opens.** The recipe page shows nothing for that moment instead of flashing "We couldn't find that recipe."
- **The source filter row shows whenever there's more than one source** (before, only when a book file existed). Order: All, Starter set, My recipes, then books. A book of yours and a book file with the same title share one button.

## November 30, 2026: v1.7 check (step 15.5)
- **The Optional and Garnish tick boxes are named by row** ("Optional, ingredient 2") for screen readers; on screen they're unchanged.
- **The recipe form asks before throwing away typing:** Cancel and "‹ Recipes" open "Leave without saving?" with Keep editing first and focused. With nothing typed, they leave straight away. Limit: the bottom bar and the browser's own Back button still leave without asking (the app's router has no way to stop them).
- **Every recipe page's back link is now "‹ Back"** and goes where you came from (Recipes, a list, Favorites, Make Now); a recipe opened directly goes back to Make Now. Before, it always said "‹ Make Now". After Save changes, the form returns to the recipe page you came from, so Back there doesn't show the same recipe twice.
- **Kept differences from the mockups:** Edit mode's back link reads "‹ Back to the recipe" (there's no edit mockup); the ingredient search says "Search, like “lime” or “cachaca”" as a hint that accents don't matter.
