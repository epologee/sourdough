# Baking schedule

The surface is used by a home baker planning a loaf and checking quantities between mixing, waiting and heating the oven. The two named recipes, their step order, quantities, independent timing controls and day/night indication remain the product's structure.

## Direction

The working model is a baker's formula sheet: clock times and weighed ingredients lead; method text follows. It is a planning instrument rather than a recipe magazine. A serif headline over cream cards, brown gradients, pill-shaped facts and repeated explanatory callouts would fit almost any food page; that combination is deliberately replaced.

The existing `og-image.png` supplies the material. The window at (120, 120) is white; the flour jar is near-neutral (233, 230, 223) over (2240, 800)-(2300, 980); the green glass edge at (2487, 1025) is (96, 106, 82). The interface uses window white for the ground and daytime steps, the flour family for dividers and selection surfaces, a darkened glass family for actions, and a near-black glass family for night steps. Text-on-fill pairs are defined separately for day and night. Brown crust is not used as a wash behind every number.

Type follows the numeric task: the system sans-serif carries method text and controls at readable sizes; the system monospace carries clock times and quantities with lining, tabular figures. It quotes the alignment of a formula sheet without importing a decorative bakery typeface. Step numbers remain as references, but lose their circular badges. Ingredient quantities remain adjacent to their step and are readable text rather than tiny chips. A complete border holds each operation, its quantities and its times together as a card.

Controls have a modest radius to identify touch targets; every step has a thin glass-family border with square corners; night steps retain their filled region because the fill means night. Tips are separated by space rather than nested boxes. There are no entrance animations or shadows on read-only content. Recipe changes and slider feedback are immediate. The start time is printed once beside its control; the reset-to-now button does not repeat it.

## Reference and level

Observed 11 December 2026: [Sous, Deborah Etsenake](https://deborahetsenake.com/work/sous), whose case study identifies the tablet rebuild as 2025-26 and the work as 2026. The inspected tablet mockups group numeric information on shared baselines, keep explanatory content subordinate, and reserve filled controls for actions. Those mechanisms inform the scale and hierarchy here. Its cream palette, editorial serif and rounded display containers are not borrowed. This is a published product-design case study, not evidence that the underlying app shipped or that its usability claims have been independently measured.

## Information homes

- Recipe names: the two large selectors.
- Start time: the start-time control; the adjacent button resets it to now.
- Chosen rest durations: their controls; step durations repeat them because the timeline must remain usable while the controls are off screen.
- Temperature and visual readiness: the method for the relevant step, without another sidebar explanation.
- Missing active shaping and preheat minutes: two adjacent optional fields. The affected steps and final time retain their uncertainty; no duration is guessed.
- The 15-minute rest remains explicit in the shaping step and is excluded from active shaping minutes.
- Starter maintenance and technique references stay separate from the bread schedule.

Dates remain with steps to orient the baker after scrolling. Step numbers remain because a baker can refer back to a numbered operation. Both are deliberate repetitions for navigation. Recipe data and calculations are unchanged.

The ingredients retain their existing place after the method, while larger tabular amounts make them independently scannable. The reference material order is preserved. Mobile control gaps are reduced, and the reset-to-now action sits beside the start-time label rather than taking another row.

Twilight backgrounds retain the existing time interpolation, but their text uses whichever light/dark foreground has the stronger measured contrast. Secondary text falls back to primary when necessary. This prevents intermediate sunrise/sunset colours from making text disappear. The full page also respects the system dark appearance; time-based daylight cards remain light so their meaning is retained.
