# Samaritan UI & Motion Design System — Reference Study

This document synthesizes the visual, typographic, chromatic, and kinetic language of **Samaritan** from *Person of Interest* (originally designed and animated by **CoSA VFX**), derived from frame-by-frame analysis of 9 broadcast and remastered YouTube clips.

## 1. Analyzed Source Footage

| YouTube ID | Clip Focus | Primary Design Patterns Observed |
|---|---|---|
| `xHAzhkIt0z4` | Samaritan UI / Beta Test Montage | Optical curved side bezels, `DOMINANT MANDATE` & `AUXILIARY MANDATE` panels, NYC Panopticon grid map, `BETA TEST RUNNING` countdown, `FEED NOT AVAILABLE`, `CONNECTION LOST` viewport frame, `SAMARITAN: OFFLINE` blackout |
| `nyyqCoiSnxA` | Samaritan Goes Online (Awakening) | Minimal monochrome `LOADING` progress bar on clinical white, infinite white parallax data assimilation corridor (`TOTAL ACCESS ACHIEVED`), `DATA ACQUISITION_` crimson meter, circular target reticles, `/// DEVIANT` dossier card, crowd trajectory splines, nationwide radar pings |
| `hhQcGHe7PSw` | Samaritan Hacks Wall Street | Razor-line aperture unfold, multi-stage panel vertical expansion (`ACCESSING DATABASE... /// NESE, NSAQ` → `FIREWALL DETECTED` → `FIREWALL DISABLED` → `INSTALLING VIRUS`), multi-index live `MARKET COLLAPSE` charts, clinical white Voice Canvas (`IT HAS BEGUN`) |
| `dn4PJFivDAY` | The Machine vs. Samaritan (S05E13) | `SAMARITAN v978.0.06.51` diagonal-hatched `INITIATING_` progress bar (`16.81%`), top-right crimson LED dots, 45° crimson hazard-stripe header (`CORE SYSTEMS UNDER ATTACK / COMPETING SYSTEM: MACHINE`) |
| `V4psfGKYAlM` | Samaritan Is On! (Beta Launch) | `ENTER TARGET` obsidian input box with solid white block cursor (`█`), hybrid dark-header/light-body `SEEKING: FINCH, HAROLD` panel, `ANALYZING.AUDIO` waveform module, linked identity radar node graph with `INCONCLUSIVE` inverted triangles |
| `yK_oFa8Uhc8` | Times Square Broadcast (S05E13) | `[!] CORE SYSTEM FAILURE` / `OPERATING CAPACITY` / `SHUTDOWN IMMINENT` dark crimson modal, close-up Voice RSVP typography (`BUT I CAN SAVE THEM`), 10fps cadence timing measurements, Ice-9 corruption glitch tears |
| `hTWDqEc4_N8` | Interchangeable (S04E22) | Crisp conversational Voice typography (`EXCHANGE`, `FOR`, `59 SECONDS`), exact proportion of display cap-height to dynamic underline rule and equilateral crimson triangle |
| `sbeA2eW2O_c` | Finch Deploys the Virus (S05E12) | Multi-monitor synchronized Voice Canvas (`STOP.`, `YOU`, `CREATION.`), punctuation retention on RSVP tokens |
| `WcIX5JFdtt4` | Harold Talks to Samaritan (S05E10) | Sustained interrogation pacing and minimal clinical contrast |

---

## 2. Core Visual Philosophy: Institutional Omniscience

Unlike *The Machine*—whose UI feels like a handmade, chaotic developer surveillance feed built by a lone programmer (yellow/white/blue boxes, raw diagnostics)—**Samaritan** is architected to feel like **sovereign corporate-state infrastructure**:

1. **Dual-Polarity Minimalism:**
   - **Clinical Light (`#EBEDF0` → `#D3D6DC` radial vignette):** Used when Samaritan speaks directly to humans (Voice Canvas) or assimilates global data streams (Data Corridor). Bright, sterile, inescapable, stripped of shadows and warmth.
   - **Obsidian Dark (`#040507` / `#090B0E`):** Used for Mandate Windows, Panopticon Maps, Target Dossiers, and CCTV HUD overlays. Framed inside **Brushed Alloy Silver (`#767A80` / `#A2A6AC`)** institutional bezels.
2. **A Single Chromatic Signal (`#E5161B` Surgical Crimson):**
   - No decorative blues, greens, or warm amber accents. Everything is strictly achromatic (alabaster, brushed grey, obsidian) **except** high-authority classifications, active locks, progress telemetry, hazard warnings, and the pulsing crimson triangle.
3. **Razor-Sharp 0px Geometry:**
   - Zero pill corners or soft shadows. Containers use `0px` radii, crisp `1px` inner hairlines, `3px–4px` alloy outer bezels, and `45°` diagonal hatches (in progress tracks and hazard headers).
4. **Canonical Delimiters & Micro-Syntax:**
   - Triple-slash namespace prefix: `/// DEVIANT`, `/// NESE, NSAQ`
   - Bracketed tokens: `[LINK]`, `[NO.TRACK]`, `[!]`, `[UNITED STATES]`
   - Dot-delimited kernel identifiers: `FBI.CODIS.SYS`, `ACTIVE.TRACK.ID`, `LOADING.ARCHIVE`, `SYS.ONLINE +0092.32-A`
   - Dual cursor semantics: blinking underscore `_` on autonomous processes (`INITIATING_`, `DATA ACQUISITION_`), solid white block `█` on human input prompts (`ENTER TARGET`).

---

## 3. Typography Translation

The broadcast graphics rely heavily on **FF Magda Clean Mono** (Cornel Windlin, Henning Krause, Critzla), known for its squared-rounded vertical sides, geometric uppercase clarity, serifed `I`, and technical proportions.

For web-native, zero-license deployment via `next/font/google`, this design system pairs three complementary faces:

| Role | Font Family | Rationale |
|---|---|---|
| **Display / Voice / Headers** | `Chakra Petch` (400–700) | Captures FF Magda Clean's chamfered/squared-geometric uppercase silhouette while providing true semibold/bold weights for Voice hero words (`WILLING`, `CAN`) and mandate headers. |
| **Terminal / Reticles / CCTV** | `Share Tech Mono` (400) | Closest open-source monospace twin to FF Magda Clean Mono's condensed flat-sided letterforms (`C`, `0`, `8`, serifed `I`). |
| **Micro-Telemetry & Tabular Data** | `IBM Plex Mono` (400–600) | Razor-sharp legibility at `9px–11px` with strict `tabular-nums` for ticking clocks, GPS coordinates, and percentages (`16.81%`). |

---

## 4. Calibrated Motion Choreography (From 10fps Frame Strips)

Frame-by-frame inspection at 100ms intervals revealed six foundational motion laws:

1. **Aperture Reveal (`180ms`, `cubic-bezier(0.16, 1, 0.3, 1)`):** Windows never fade or float gently into place. A `1px` black horizontal razor line splits vertically outward to full panel height with exponential deceleration and zero bounce.
2. **RSVP Word Cadence (`280ms–640ms/word`, `steps(1)` swap + `120ms` rule snap):** Words replace instantaneously without cross-fade. Only the `2px` underline rule dynamically resizes horizontally to hug each word's exact measure (`I` shrinks tight; `CALCULATING` expands wide). Punctuated clause endings hold ~1.6× longer (`640ms`).
3. **Crimson Triangle Heartbeat (`1150ms` idle / `420ms` speaking):** An upward-pointing equilateral crimson triangle (`▲`) centered directly below the rule pulses smoothly (`opacity: 0.24 → 1.0`), providing the sole cue of an active consciousness.
4. **Deterministic Glyph Scramble (`220ms–360ms`):** Status changes (`FIREWALL DETECTED` → `FIREWALL DISABLED`) sweep left-to-right across uppercase characters, cycling glyphs deterministically before locking.
5. **Reticle Acquisition (`240ms` contraction + continuous counter-orbit):** Concentric circular HUD rings contract sharply onto targets while segmented arcs orbit in opposite directions and four cardinal inward chevrons snap crimson upon `DEVIANT` / `THREAT` classification.
6. **Ice-9 Corruption (`40ms–110ms` stochastic bursts):** Under attack, perfection fractures via horizontal monochrome data-tear bars, subtle RGB chromatic aberration (`±1.2px`), and brief vertical roll sync glitches.
