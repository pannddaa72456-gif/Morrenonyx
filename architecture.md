# Architecture & Design

## Product architecture
- Frontend: Vite + React + TypeScript, static build for Vercel.
- Backend: separate Node.js + Express service in `../morrenonyx-api`, deployed to Railway and reached through `VITE_API_URL`.
- Browser responsibilities: file selection, local preview, local metadata extraction via HTML5 video where possible, upload/process progress, and result preview/download.
- Server responsibilities: ffprobe inspection, remux or H.264/AAC transcode, queueing, temporary-file lifecycle, and result delivery.

## Design movement
Pop Brutalism: a functional creator tool with deliberately loud color blocking, thick black rules, and hard offset shadows.

## Core principles
1. Make the next action obvious: the `PROSES` control remains in the main flow.
2. Show technical truth instead of hiding failures: every metadata card has an explicit unavailable/error state.
3. Prefer tactile, high-contrast controls that work on a phone with a thumb.
4. Keep destructive or slow operations visible through status labels and progress bars.

## Color philosophy
Ink black carries structure, warm paper keeps long sessions readable, acid lime marks readiness, and signal orange marks active work. Electric blue is reserved for secondary information and result states.

## Layout paradigm
A stacked workbench: identity strip, upload bay, before/after technical cards, then action/status rail. Desktop uses an asymmetrical two-column workbench; mobile collapses into a single thumb-friendly column.

## Signature elements
- Oversized black `ONYX` wordmark with a lime slash mark.
- Hard 6px black shadows on cards and buttons.
- Chunky status chips and progress rails that look like physical labels.

## Interaction philosophy
Controls respond with a 2px translate toward their hard shadow on press, never with soft floating effects. Errors are short, specific, and placed beside the action that can resolve them.

## Animation
Use short 120–180ms transitions for press, progress, and result reveal. Avoid decorative motion during upload/transcode; preserve attention for the progress rail. Respect reduced-motion preferences.

## Typography system
Use system UI fonts for reliable Android rendering. Display headings are uppercase, extra-bold, and tightly tracked; body text is compact and plain. Technical values use a monospace stack for scanability.

## Brand essence
A no-nonsense HD prep bench for mobile creators who refuse blurry uploads. Personality: punchy, transparent, dependable.

## Brand voice
CTAs are direct and energetic: “RAPIKAN VIDEO” and “AMBIL MP4”. Microcopy is honest: “Kalau metadata gagal dibaca, kami akan bilang—bukan membiarkan panel kosong.”

## Wordmark & logo
The wordmark is `morren/ONYX`: lowercase utility label followed by an oversized block word, with a diagonal slash acting as both playhead and sharpness marker.

## Signature brand color
Onyx Lime `#D8FF3E`.
