---
name: Swalpa adjust
description: One signal, two ways to drive, styled as an Indian direction board over two roads seen from above.
colors:
  board-green: "#0b5a38"
  board-deep: "#07402a"
  signal-yellow: "#ffd23c"
  letter-white: "#ffffff"
  ink: "#1a1a14"
  road-grey: "#6a7075"
typography:
  display:
    fontFamily: "Tamma, sans-serif"
    fontSize: "clamp(2rem, 4.6vw, 4rem)"
    fontWeight: 800
    lineHeight: 1.05
  headline:
    fontFamily: "Tamma, sans-serif"
    fontSize: "clamp(2.125rem, 4.6vw, 4rem)"
    fontWeight: 800
    lineHeight: 1.05
  title:
    fontFamily: "Tamma, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1.05
  body:
    fontFamily: "Tamma, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Tamma, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 800
    lineHeight: 1.05
rounded:
  control: "8px"
  track: "3px"
components:
  button:
    textColor: "{colors.letter-white}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "4px 16px 0"
    height: "48px"
  button-pressed:
    backgroundColor: "{colors.letter-white}"
    textColor: "{colors.board-deep}"
  button-primary:
    backgroundColor: "{colors.signal-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  segment-checked:
    backgroundColor: "{colors.letter-white}"
    textColor: "{colors.board-deep}"
  range-thumb:
    backgroundColor: "{colors.signal-yellow}"
    rounded: "{rounded.control}"
    size: "30px"
---

# Design System: Swalpa adjust

## Overview

**Creative North Star: "The Direction Board"**

The page is the green of an Indian road direction board, lettered in white, with yellow for the things that matter. Two roads seen from above sit side by side in time under one signal, and each carries its own score like a board. Vehicles are flat, strong paint on grey road: a hot afternoon at a city signal.

**Key Characteristics:**
- One typeface with Latin and Kannada letters.
- Flat colour, thick borders, no box shadows.
- The first screen is the experiment; the writing comes after it.
- Figures are also given as text, and state is never shown by colour alone on the signal.

## Colors

A board green ground, white lettering and one yellow accent; the richer colours belong to the painted street.

### Primary
- **Board Green** (#0b5a38): page background, scrollbar track, browser theme colour.
- **Signal Yellow** (#ffd23c): the headline result, score figures, the primary button, range thumb, focus outline, selection, link hover, and the "Adjusting" table columns.

### Neutral
- **Letter White** (#ffffff): text, control borders, range track, pressed and checked fills. Table rules use it at 35% (#ffffff59).
- **Board Deep** (#07402a): text on white fills.
- **Ink** (#1a1a14): text on yellow.
- **Road Grey** (#6a7075): carriageway.

### Canvas paint
Scene colours live in `src/paint.js`, not in CSS: verge, kerb, road patches, vehicle paint, riders, the cow, and the signal plate (#17191b) with GO (#6ff0a0) and STOP (#ff8a78). Keep them inside the canvas.

### Named Rules
**The Yellow Means Look Rule.** Yellow marks a result, the main action or where you are. It is not a decorative fill.

## Typography

**Font:** Baloo Tamma 2, self-hosted as `Tamma` (500 and 800, plus a Kannada 800 subset), with `sans-serif` fallback and `font-display: swap`. It does every job, including canvas text.

### Hierarchy
- **Display** (800, clamp 2 to 4rem, 1.05, balanced): the page title; the Kannada name follows at half size.
- **Headline** (800, clamp 2.125 to 4rem): section headings. The closing caveats heading is smaller (1.875 to 2.75rem).
- **Title** (800, 1.5rem): road names.
- **Figures** (800, 2rem result, 1.75rem scores, line-height 1): yellow; scores use tabular numerals.
- **Body** (500, 1.125rem, 1.45): prose, with the long paragraphs capped at 62ch. The lead is 1.25rem.
- **Label** (800, 1.0625rem, 1.05): controls.

Narrow portrait and short landscape screens step these sizes down.

### Named Rules
**The One Face Rule.** Hierarchy comes from the two weights and size, never a second family.

## Layout

The first screen (`.stage`, 100svh, min 600px) is a column: header, the two roads sharing the remaining height, then the control desk. Roads stack as two equal rows; in portrait at 860px and below they become two columns and each road is drawn running up the screen. In landscape at 560px tall and below the stage scrolls, the roads take 66svh and the desk stays on one line.

Horizontal padding is `--pad` (clamp 14px, 3vw, 44px). Reading sections pad clamp(56px, 8vw, 110px) vertically and use a two-column grid (gap 22px 56px, max 1120px) that becomes one column at 860px and below. The wide table scrolls inside its own wrapper.

## Elevation & Depth

Flat. There are no CSS shadows; separation comes from colour and borders. Depth exists only in the painted scene, where each vehicle has a flat translucent offset shape under it (#0000003d) and the cow a soft ellipse (#0000002e).

## Shapes

Rounded like road signs: 8px on controls and the range thumb, 3px on the range track. Controls have 3px solid borders. Segmented choices round only their outer ends and share inner edges. The road canvases run edge to edge, square.

## Components

### Buttons
Chunky outlined signs: transparent, 3px white border, 8px radius, min height 48px (44px on compact screens).
- **Hover** (hover-capable devices): white fill and border, Board Deep text.
- **Pressed** (`aria-pressed=true`): white fill, Board Deep text. Forced colours use Highlight and HighlightText.
- **Primary** (`.go`): yellow fill and border, Ink text, min width 104px (dropped on short landscape).
- **Focus:** 3px yellow outline, offset 3px (the global treatment).

### Segmented choice
A radio group drawn as joined buttons, with a visually hidden legend and native inputs stretched transparently over each segment. Checked is white with Board Deep text; keyboard focus outlines the segment in yellow.

### Range
6px white track with a 30px rounded-square yellow thumb inside a 48px hit area, labelled, with the value beside it in tabular numerals (hidden on short landscape).

### Road panel
A road name at top left, a right-aligned score line (through, wait, behind) with yellow figures, and a canvas filling the rest. In two-column portrait the name sits above and the score becomes a small grid.

### Signal plate (signature)
Painted on each canvas: a dark rounded plate with the word GO or STOP and the seconds left.

### Table
Right-aligned tabular numerals with the row label left, 2px translucent white row rules, and the "Adjusting" columns in bold yellow.

### Links
Inherit text colour with a 2px underline offset 4px; hover puts Ink on a yellow fill.

### Motion
Only the simulation moves (three times real speed); CSS has no transitions. With reduced motion it starts paused. It stops when the roads are off screen or the tab is hidden. Horns are off until asked for.

## Do's and Don'ts

### Do:
- **Do** keep Board Green as the page ground with white lettering.
- **Do** give both roads the same visual treatment, so only the driving differs (lane dashes are fainter on the adjusting road).
- **Do** say every state in words or numbers as well as colour.
- **Do** keep touch targets at 44px or more on buttons and segments.

### Don't:
- **Don't** add box shadows, gradients or glass effects to the interface.
- **Don't** add a second typeface or a second interface accent.
- **Don't** let canvas vehicle colours leak into controls or text.
- **Don't** make anything move on its own when the device asks for less motion.
