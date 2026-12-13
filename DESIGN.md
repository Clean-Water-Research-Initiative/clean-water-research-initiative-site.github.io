---
name: Clean Water Research Initiative
description: A single-page descent through a water column, where each project is a working instrument.
colors:
  sky: "#eef6f4"
  surface: "#d9eeeb"
  photic: "#2f8ea3"
  waterline: "#146a85"
  mid: "#0d5068"
  deep: "#0b3f59"
  deeper: "#08304a"
  abyss: "#06223a"
  floor: "#041726"
  ink: "#0d2a38"
  ink-2: "#33566a"
  foam: "#eef8f7"
  foam-2: "#c4e0e4"
  foam-3: "#9fc6ce"
  line-dark: "rgba(181, 214, 220, .18)"
  line-light: "rgba(13, 42, 56, .14)"
  amber: "#f5b841"
  amber-ink: "#3a2600"
  teal: "#5fb3c2"
  glass: "#7fd1dc"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, 7.2vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.6vw, 3.9rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.4rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  statement:
    fontFamily: "Bricolage Grotesque, Figtree, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 2.3vw, 1.85rem)"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.12rem, 1.6vw, 1.32rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Figtree, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
  figure:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "clamp(1.6rem, 3vw, 2.4rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\" 1"
rounded:
  hairline: "3px"
  control: "10px"
  panel: "14px"
  stage: "18px"
  instrument: "22px"
  pill: "999px"
spacing:
  s1: "8px"
  s2: "16px"
  s3: "24px"
  s4: "40px"
  s5: "64px"
  s6: "104px"
  s7: "160px"
components:
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.foam}"
    rounded: "{rounded.pill}"
    padding: "0.8em 1.35em"
  button-solid-hover:
    backgroundColor: "{colors.mid}"
    textColor: "{colors.foam}"
  button-solid-on-dark:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.8em 1.35em"
  button-amber:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.pill}"
    padding: "0.8em 1.35em"
  button-line-light:
    textColor: "{colors.foam}"
    rounded: "{rounded.pill}"
    padding: "0.8em 1.35em"
  button-ghost:
    textColor: "{colors.foam-2}"
    rounded: "{rounded.pill}"
    padding: "0.8em 0.6em"
  tag-published:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
  tag-preprint:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
  tag-live:
    textColor: "{colors.glass}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
  filter-chip:
    textColor: "{colors.foam-2}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  filter-chip-active:
    backgroundColor: "{colors.foam}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  segment-option:
    textColor: "{colors.foam}"
    rounded: "{rounded.control}"
    padding: "9px 10px"
  instrument-panel:
    backgroundColor: "rgba(4, 23, 38, .45)"
    textColor: "{colors.foam}"
    rounded: "{rounded.panel}"
    padding: "{spacing.s3}"
  instrument-housing:
    backgroundColor: "rgba(4, 23, 38, .32)"
    textColor: "{colors.foam}"
    rounded: "{rounded.instrument}"
    padding: "clamp(20px, 3vw, 40px)"
---

# Design System: Clean Water Research Initiative

## Overview

**Creative North Star: "The Water Column"**

The page is one continuous descent. It opens on a pale, sunlit surface with dark ink type. A live canvas waterline crosses the lower first viewport, and below it every section sits a little deeper, from a teal waterline down through mid-water and abyss to the sea floor. Colour does the wayfinding: how dark the water is tells you how far down you are, and a droplet-marked depth gauge on the right edge names the stop.

Content under the surface is not laid out as a grid of cards. Each project is a working instrument (a microscope eyepiece, a spill tank, a lab bench and beaker, a budget calculator, a lab-to-tap pipe) set into open water, with its context in ruled rows of hairline-divided text around it. The density is that of a research notebook, not a brochure: measured figures in a monospace, short plain-language leads, and the technical depth kept behind "For researchers" disclosures. One warm colour, reagent amber, is the only signal. It marks what is live, selected, published, or crossing a threshold.

Motion is buoyant and decelerating: drops bob and fall, bars fill on entry, panels rise. Everything honours `prefers-reduced-motion`. Every simulation is labelled as an illustration in a small hollow-square note.

**Key Characteristics:**
- A light-to-dark vertical gradient of water as the page's spine; no section returns to light after the waterline.
- Ink type above the waterline, foam type below it.
- Reagent amber as the single signal colour, used sparingly against cool water.
- Instruments are the only contained surfaces; everything else is ruled with 1px foam hairlines.
- Bricolage Grotesque display, Figtree body, JetBrains Mono for measured figures only.
- The droplet is the one recurring mark.

## Colors

A cool, single-hue water ramp from pale sky-teal to near-black navy, with one warm reagent amber as the signal.

### Primary
- **Reagent Amber** (amber): the signal. It marks the selected slide, segment, instrument, or pipe node, the "hot" calculator row, the instrument's primary action ("Classify this slide", "Deploy 12 gels", "Add the framework"), the peer-reviewed tag, the running pipeline step, dashed threshold lines (the UNICEF 10% ceiling), range-slider progress, focus rings, and text selection. Always paired with **Amber Ink** (amber-ink) when it is a fill.

### Secondary
- **Instrument Teal** (teal): completed or progressing states, never the signal. It is the depth-gauge fill and active droplet, finished pipeline steps, passed pipe nodes, measured bar fills, and the water tint of canvas drops.
- **Lens Glass** (glass): small in-instrument headings (tray and panel titles, segment legends), the live/in-progress tag and its pulse, the research-index status line, and glassy outlines on hover.

### Neutral
- **Sky** (sky): the surface. Top of the hero gradient, the frosted top bar once scrolled, the hairline on the brand droplet.
- **Surface Water** (surface): bottom of the hero gradient, just above the waterline.
- **Photic Teal** (photic): the brand droplet fill, the favicon droplet, and the scrollbar thumb.
- **Waterline** (waterline): where the hero canvas water meets the impact calculator; the top of the first underwater gradient. Currently hard-coded in the stylesheet and hero canvas, not yet a custom property.
- **Mid-water, Deep, Deeper, Abyss, Floor** (mid, deep, deeper, abyss, floor): the descent, assigned in order to research, hydrogels, MOFs, the lab-to-tap pipe, recognition, and the close. Floor is also the body background and scrollbar track.
- **Ink** (ink) and **Ink 2** (ink-2): primary and secondary text above the waterline; ink is also the solid button fill on light.
- **Foam, Foam 2, Foam 3** (foam, foam-2, foam-3): primary, secondary, and tertiary text below the waterline. Foam 3 is for citations, units, ticks, and illustration notes.
- **Dark Hairline** (line-dark) and **Light Hairline** (line-light): 1px rules for rows, ledgers, tables, and the top-bar underline, on dark and light water respectively.

### Named Rules
**The Reagent Rule.** Amber is the only signal colour. It appears where something is selected, live, measured as the winner, or crossing a threshold. It is never a section background, never decoration, and never used for body text.

**The Descent Rule.** Section backgrounds only get darker as the page scrolls, stepping down the water ramp in order. Text flips from ink to foam at the waterline and stays foam to the floor.

**The Shallow-Water Legibility Rule.** Foam 3 and Lens Glass at small sizes belong on Deep water or darker. On Waterline and Mid-water, small secondary text steps up to Foam 2 or Foam.

## Typography

**Display Font:** Bricolage Grotesque (with Figtree, system-ui)
**Body Font:** Figtree (with system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** JetBrains Mono (with ui-monospace, SFMono-Regular, Consolas), for measured figures only

**Character:** A warm, slightly quirky grotesque, set tight and heavy for the titles, over a clean, friendly humanist sans for reading. The mono reads as instrument output.

### Hierarchy
- **Display** (700, clamp(2.8rem, 7.2vw, 6rem), 0.95, -0.04em): the hero title only. The close heading uses the same tight tracking at clamp(2.4rem, 6vw, 5rem).
- **Headline** (600, clamp(2.2rem, 4.6vw, 3.9rem), 1.05): section headings. Balanced wrapping.
- **Title** (600, clamp(2rem, 4vw, 3.4rem), 1.05, -0.035em): project names. Smaller h3s (pipe panel, results) step down to clamp(1.5rem, 2.4vw, 2rem).
- **Statement** (display face at 400, clamp(1.3rem, 2.3vw, 1.85rem), 1.3): one closing sentence under an instrument that states its impact. Headline statistics ("1.7 billion", the budget amount) use the display face at 600 with tabular figures.
- **Lead** (Figtree 400, clamp(1.12rem, 1.6vw, 1.32rem), 1.5): hero lede and project leads, max 34–46em. Key figures in a lead are bolded in amber.
- **Body** (Figtree 400, 17px, 1.6; 16px under 720px): paragraphs held to about 36em.
- **Label** (Figtree 600, 0.78–0.92rem, sentence case, no tracking): tags, legends, tray titles, ledger groups, credits keys, table heads.
- **Figure** (JetBrains Mono 400, tabular numerals, -0.01 to -0.02em): calculator counts, results values, spill readouts, swap counts, step numbers, chart tooltips.

### Named Rules
**The Measured Figure Rule.** JetBrains Mono is for numbers an instrument measured or computed. Labels, prose, and headings never use it.

**The Sentence Case Rule.** Every label is sentence case at normal tracking. Hierarchy comes from weight and colour, not uppercase or letter-spacing.

## Layout

A single column of full-bleed water bands. Content sits in a centred container (max 1240px) with a fluid gutter of clamp(16px, 4vw, 48px). Spacing follows a seven-step scale (s1–s7, 8px to 160px). s3 and s4 separate elements within a block, s5 separates blocks, and s6 is the top padding of a project band. Prose is capped by measure (34–46em) rather than by grid columns.

The hero is a two-column grid (1.15fr / 1fr) with the title left and the drop field right. Two sourced "soundings" sit in a two-column row underwater. Instruments use asymmetric multi-column grids: microscope 200px / 1fr / 290px, spill 1fr / 340px, lab bench 1.5fr / 1fr, and a two-column project body below. Ledgers and result tables are CSS grids with fixed label columns.

Breakpoints: 1180px (the microscope side column wraps under), 1100px (depth-gauge labels hide), 980px (instruments and hero stack to one column), 820px (top-bar links collapse to the Contact button), 720px (mobile type and spacing, tables reflow to labelled pairs), 640px (depth gauge hides).

## Elevation & Depth

Depth is mostly carried by water colour. Surfaces are flat, and separation comes from the darkening ramp and from 1px hairlines. Shadows are reserved for objects that sit in the water: instruments, the primary buttons, the verdict pill, and slider thumbs. All shadows are soft, low, and use a negative spread, so they read as a pool of darkness below an object rather than as a lift. The frosted top bar (blur 14px, saturate 1.3) is the one translucent layer.

### Shadow Vocabulary
- **Submerged instrument** (`box-shadow: inset 0 0 0 1px var(--line-d), 0 40px 80px -50px rgba(0,0,0,.6)`): the calculator housing; the spill stage uses `0 40px 80px -40px rgba(0,0,0,.7), 0 0 0 1px var(--line-d)`.
- **Ink button pool** (`box-shadow: 0 8px 20px -10px rgba(6,34,58,.55)`): solid buttons on light water.
- **Reagent glow** (`box-shadow: 0 8px 22px -12px rgba(245,184,65,.7)`): amber buttons; amber drop-shadow on the pipe tracer and a highlighted bench instrument.
- **Verdict pill** (`box-shadow: 0 14px 30px -10px rgba(0,0,0,.6)`): the microscope verdict floating over the lens.
- **Hairline rule** (`box-shadow: 0 1px 0 var(--line-l)` / `var(--line-d)`): the top bar underline.

### Named Rules
**The Hairline Rule.** Under the water, structure is drawn with 1px foam hairlines (line-dark) between rows, not with filled cards. Lists, ledgers, results tables, readouts, and disclosures are ruled.

## Shapes

The language is round and fluid. Every button, tag, chip, tab, and floating label is a full pill (999px). Instrument housings get soft, generous corners: 22px on the calculator, 18px on the spill stage, 14px on bench panels. Controls inside an instrument (slides, segments, bar tracks) use about 10px, and measurement tracks narrow to 3px. The microscope eyepiece, pipe nodes, and slider thumbs are true circles. The droplet silhouette, masked from one SVG so it takes `currentColor`, recurs as the favicon, brand mark, depth-gauge stops, calculator unit, legend key, and pipe tracer.

**The Droplet Mark Rule.** The droplet is the only recurring glyph. New markers, counters, and progress indicators use the droplet mask before they use any new icon.

## Components

### Buttons
Rounded, confident, and buoyant.
- **Shape:** full pill (999px), 1.5px border, Figtree 600 at 0.95rem; small variant 0.88rem.
- **Solid:** ink on light water, foam on dark water and in projects. Hover deepens (mid on light, white on dark).
- **Amber:** the one primary action inside an instrument, amber with amber-ink text and a reagent glow; hover brightens.
- **Line / Line-light:** a currentColor outline for secondary actions; hover adds a faint tint and full-opacity border.
- **Ghost:** foam-2 text for Reset, brightening to foam.
- **Hover / Active / Disabled:** lifts 2px on hover over the house ease, presses to 0.98 on active, and drops to 45% opacity when disabled. Focus is a 2px amber outline offset 3px.

### Chips
- **Status tags:** pill, 0.78rem 600. Peer-reviewed is amber, preprint is foam on ink, and in-progress is a glass outline tint with a pulsing glass dot.
- **Filters and tabs:** hairline pills in foam-2. Selected inverts to a foam fill with ink text. Calculator tabs sit in a recessed pill track.

### Cards / Containers
Containers are instruments, not cards.
- **Corner Style:** 14–22px (see Shapes).
- **Background:** translucent floor-navy (rgba(4,23,38,.32–.45)) over the section's water.
- **Shadow Strategy:** inset 1px hairline plus a submerged pool (see Elevation & Depth).
- **Internal Padding:** s3 for panels, clamp(20px, 3vw, 40px) for the calculator housing.

### Inputs / Fields
- **Range sliders:** a 4px track with amber progress over 20% foam, and a foam thumb with a 4px amber ring.
- **Segmented choices:** a three-up grid of 10px-rounded hairline options with a bold name and a foam-3 sub-line. Checked shows an amber border with an amber tint; focus shows an amber outline.
- **Selectable slides:** hairline tiles that nudge right on hover and show an amber border and tint when checked.

### Navigation
- **Top bar:** transparent over the surface, then frosted sky with a light hairline once scrolled, then translucent abyss with foam text once underwater. Links are Figtree 500 at 0.93rem and 82% opacity, underlining on hover. Contact is an outlined pill. Below 820px only Contact remains.
- **Depth gauge:** a fixed right-edge column of droplet stops on a 2px line with a teal fill tracking scroll. The active stop scales 1.35× in teal, and labels slide in on hover, focus, or active. Labels hide below 1100px and the gauge hides below 640px.

### Ruled Index and Ledger
Rows divided by line-dark: a display-face name, a foam-2 description, and a glass status or year. On hover a row indents 12px or washes with a faint left-to-right foam gradient. Filtered-out ledger rows fade to 16%.

### Researcher Disclosure
A hairline-ruled `details` whose summary is foam-2 600 text with a masked arrow that rotates from pointing right to pointing down when open. The body holds the methods in one or two columns.

### Mission Points
Bold-led bullet points, each marked with an amber droplet glyph (masked `assets/drop.svg`) instead of a bullet. They sit in a recessed floor-navy panel beside the problem statement. The bolded lead phrase is foam and the continuation is foam-2.

### Project Slides
A horizontal scroll-snap carousel. Each slide is 86% wide, so the next one peeks in. A slide is a 22px-rounded floor-navy card: an authored flat SVG illustration fills the left half (preserveAspectRatio slice), and the body sits on the right with a display title, an amber display sub-line, a short summary, status tags, and an amber "Dive into the research" pill. Round outline prev/next buttons sit top-right, and droplet dots below mark the current slide (the active dot is amber and scaled 1.2).

### Story Columns
The research narrative runs as three equal columns, "The problem / What we built / What we found", each a Figtree 600 h4 over foam-2 body. They stack below 980px.

### Open Access Callout
A full-width 16px-rounded link block on an amber 10% tint with an amber inset hairline: an open-padlock line icon, bold foam lead text, and an amber "Read the paper" action with an external-arrow icon. It lifts 2px on hover. Every published study gets one.

### Illustration Note
A 0.78rem foam-3 line prefixed by a 7px hollow rounded square. It sits under every simulation to say it is an illustration and not data.

## Do's and Don'ts

### Do:
- **Do** step section backgrounds down the water ramp (sky, surface, waterline, mid, deep, deeper, abyss, floor) in order.
- **Do** reserve amber for the selected, live, winning, or threshold value, and for the single primary action in an instrument.
- **Do** set measured and computed numbers in JetBrains Mono with tabular numerals.
- **Do** rule rows with 1px line-dark hairlines and keep content in open water around the instruments.
- **Do** use full pills (999px) for every button, tag, chip, and tab.
- **Do** label every simulation with the hollow-square illustration note.
- **Do** keep small foam-3 and glass text on deep water or darker.
- **Do** honour `prefers-reduced-motion`; the house ease is cubic-bezier(.16, 1, .3, 1).

### Don't:
- **Don't** return to a light background after the waterline.
- **Don't** introduce a second warm or signal colour; teal and glass mark progress and status, never alerts.
- **Don't** wrap prose, stats, or list items in filled cards; containers are for instruments.
- **Don't** use JetBrains Mono for labels, headings, or prose.
- **Don't** set labels in uppercase or with wide letter-spacing, and don't place a small label above a heading.
- **Don't** use hard, zero-blur, or offset shadows; shadows are soft pools with negative spread.
- **Don't** add new icon glyphs where the droplet mask can carry the meaning.
