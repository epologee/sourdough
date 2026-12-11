# Baking schedule

A home baker plans a loaf, then checks quantities between mixing, waiting and heating the oven. The named recipes, their step order, quantities, independent timing controls and day/night indication remain the product's structure.

## Character

The surface is a baker's recipe card: warm material around precise, readable measurements. A compact crop of the existing bread image gives the header its subject without adding a hero section ahead of the controls. Serif titles provide the recipe-book register; method text stays in a readable system sans-serif, and clock times and quantities keep lining, tabular figures. Complete thin borders keep each operation, its quantities and its times together as one card. There are no shadows, decorative badges or entrance animations.

The existing `og-image.png` supplies the material. The flour jar is near-neutral (233, 230, 223) over (2240, 800)-(2300, 980); the crust at (1450, 710) is (134, 98, 72), and the deep blade shadow at (1810, 1100) is (46, 23, 7). The light ground and card fills come from bright flour tints, action and border colours from the crust family, and nighttime fills from its deep shadow. Text-on-fill pairs are defined separately for light and dark appearances and for time-based day/night steps. Intermediate sunrise/sunset colours choose the foreground with the stronger measured contrast.

Charter, with Georgia as fallback, is reserved for the title and step names: a familiar book face, at headline size. It does not carry small controls or data. The system sans-serif carries method text and controls; system monospace carries clock times and weighed amounts. Ingredient quantities remain in their existing position and are large enough to scan independently of the method.

The header image is decorative and uses the already-tracked bread asset. Its fixed footprint keeps the controls stable as the image loads. It is cropped in CSS around the loaf; no extra illustration or stock photograph is introduced. The rest of the page remains the planning tool, including the compact paired minute fields and reset-to-now action beside the start time.

## Reference and level

Observed 11 December 2026: [Sous, Deborah Etsenake](https://deborahetsenake.com/work/sous), whose case study identifies the tablet rebuild as 2025-26 and the work as 2026. Its inspected tablet mockups group numeric information on shared baselines, keep explanatory content subordinate, and reserve filled controls for actions. Those mechanisms inform hierarchy here; the product's own bread image determines the character and palette. The reference is a published design case study, not evidence that the underlying app shipped or that its usability claims have been independently measured.

## Information homes

- Recipe names: the large selectors.
- Start time: the start-time control; the adjacent button resets it to now.
- Chosen rest durations: their controls; step durations repeat them because the timeline must remain usable while the controls are off screen.
- Temperature and visual readiness: the method for the relevant step, without another sidebar explanation.
- Missing active shaping and preheat minutes: two adjacent optional fields. Affected steps and the final time retain their uncertainty; no duration is guessed.
- The 15-minute rest remains explicit in the shaping step and is excluded from active shaping minutes.
- Starter maintenance and technique references stay separate from the bread schedule.

Dates remain with steps to orient the baker after scrolling. The visible step marker is a 28 px outline icon for the actual operation: starter jar, mixing or resting bowl, hands and dough, rising bowl, shaping, refrigerator, thermometer, covered pot, oven or baked loaf. The set shares one stroke weight and the step title supplies its meaning. Icons are decorative for assistive technology; ordered list semantics retain the sequence without repeating the title. Dates repeat deliberately for orientation after scrolling. A third experimental recipe uses the same visual grammar. Its timings remain estimates, include cooling, and retain uncertainty for active shaping. Observable readiness belongs beside the action; linked terms open one shared glossary. Covering instructions distinguish a lid during bulk fermentation from a cloth-lined proofing bowl with an outer cover. Quantities are for one loaf, with explicit doubling and sequential-baking guidance. The original two recipes retain their amounts and timing calculations.


## Relative timing windows

The third recipe uses a flat Gantt with a common clock axis, explicit day headings and the established night shading. Only the start time remains a time slider. Step durations follow the recipe and temperature reference; rows select an operation card rather than exposing duration controls. There are no blocked hours or automatic shifts around a sleep schedule. Preheating belongs beside the end of cold proof, with a manufacturer-dependent lead time, rather than an extra generic hour in the plan.

Bands express opportunities to inspect, not guaranteed ripeness or expiry deadlines. Bulk references at 18, 21, 24 and 27 °C come from [The Sourdough Journey (2024)](https://thesourdoughjourney.com/wp-content/uploads/2024/01/The-The-SECRET-of-Bulk-Fermentation-Measuring-Dough-Temperature-and-Percentage-Rise.pdf), calibrated to a related wheat formula with 20% starter and cold final proof. They are practice references, not a validated model of this exact flour, starter and hydration. A representative midpoint supplies the forward estimate; observable dough readiness determines the real transition. Starter ripeness has no numeric band until a relevant observation exists; the surface shows that gap instead of inventing a maximum. Timers, flexible rest ranges and open-ended cooling use distinct geometry as well as wording.

The selected operation card keeps quantities and observable readiness together. The compact chart pairs covered and uncovered baking in one row. The oven finish is marked directly on the axis and remains inside it at narrow widths. Row labels do not repeat times already encoded by position. Print is a separate single-column recipe sheet with numbered steps, subtle rules, ingredient chips and subordinate clock times. Every operation prints, including the selected temperature and uncertainty; the chart and controls stay on screen. The other recipes keep their own recipe calculations and card-based structure.

## Guidance and reference

Readiness and recovery stay visible together in the selected operation card. Recovery text gives the immediate response to slow, fast or damaged dough without a disclosure. A compact reference navigation below the schedule links to visible glossary, starter maintenance and technique sections. Recipe sources remain in a visible section for the experimental recipe. Print retains every operation, quantities and concise recovery guidance on one A4. Glossary, maintenance and full bibliography remain reference material in the app.

## Printed recipe sheet

The print composition follows the original recipe sheet: warm serif typography, numbered operations and quantities near the method. It is not a reduction of the screen cards. The first two recipes use their canonical methods directly; the third uses an editorial print summary alongside canonical amounts and calculated times. The summary retains observable readiness, temperature references, unknown shaping time, the manufacturer condition for heating the empty pot and the complete two-loaf process. Each recipe, including its oven finish, fits one portrait A4 at normal print scale.

The start-time slider selects a clock time today, including times before now for a bake already underway. It never advances an earlier selection to tomorrow. The now action returns to the current instant.

Each recipe offers its own static Rhylthyme link above the steps. The third recipe uses 21 °C; visible labels distinguish fixed defaults from current planner settings. The adjacent copy action copies the hosted JSON URL. Rhylthyme owns the start moment, and readiness steps require manual completion.

Recipe selection is reflected in #michiel, #jorn or #yoris and restored on reload. Internal reference links scroll to their target without replacing that recipe hash.
