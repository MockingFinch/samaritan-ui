# Samaritan UI — Architecture & Engineering Decisions

## Purpose

**Samaritan UI** (`samaritan-ui`) is a complete, production-grade React & Next.js web component library engineered for large-scale commercial applications—applying the clinical/obsidian institutional aesthetic and machined motion grammar of **Samaritan** (*Person of Interest* / CoSA VFX) to full Ant-Design-scale web components rather than TV prop replicas.

## Complete System Architecture

### Global Infrastructure
- **`ConfigProvider` (`src/design-system/context/ConfigProvider.tsx`):** Drives semantic dual-polarity theming (`data-sam-theme="clinical" | "obsidian"`), global component density (`data-sam-size="sm" | "md" | "lg"`), locked 0.5× Framer Motion configuration (`<MotionConfig reducedMotion="user">`), optional Web Audio micro-feedback (`samaritanAudio`), and global portal viewports (`MessageViewport` + `NotificationViewport`).
- **Single Barrel Entry (`src/design-system/index.ts`):** Re-exports all tokens, types, utilities, `ConfigProvider`, and **67 cataloged component & motion groups** across **73 component modules** organized into 7 architectural domains:
  1. **General (4):** `Button` (+ `ButtonGroup`), `Typography` (`Title`, `Text`, `Paragraph`, `Link`), `FloatButton` (+ `FloatButtonGroup`, `BackTop`), `Icon` (`StatusTriangle`, `ReticleMark`)
  2. **Layout (6):** `Divider`, `Flex`, `Grid` (`Row`, `Col` 24-col responsive), `Layout` (`Header`, `Sider`, `Content`, `Footer`, `SiderContext`), `Space` (+ `SpaceCompact`), `Affix`
  3. **Navigation (7):** `Tabs` (`line`, `card`, `editable-card`), `Menu` (`horizontal`, `vertical`, `inline`), `Dropdown`, `Breadcrumb` (`default`, `slash`), `Steps`, `Pagination`, `Anchor`
  4. **Data Entry (18):** `Input` (+ `Password`, `Search`, `TextArea`, `OTP`), `InputNumber`, `AutoComplete`, `Select` (single/searchable/grouped/multi-tag), `Cascader`, `Checkbox` (+ `CheckboxGroup`), `Radio` (+ `RadioGroup`, `RadioButton`), `Switch`, `Slider` (single/range), `Rate`, `DatePicker` (+ `RangePicker`), `TimePicker`, `ColorPicker`, `Mentions`, `Transfer`, `TreeSelect`, `Upload`, `Form` (+ `FormItem`, `useForm`)
  5. **Data Display (20):** `Table` (sort/search/filter/select/expand/paginate), `Card` (+ `CardMeta`, `CardGrid`), `Segmented`, `Statistic` (+ `StatisticCountdown`), `Descriptions`, `Collapse`, `Tree`, `Calendar`, `Timeline`, `Tag` (+ `CheckableTag`), `Badge` (+ `BadgeRibbon`), `Avatar` (+ `AvatarGroup`), `List` (+ `ListItem`, `ListItemMeta`), `Popover`, `Tooltip`, `Carousel`, `Image` (lightbox zoom/rotate), `QRCode`, `Empty`, `Tour`
  6. **Feedback (11):** `Modal`, `Drawer`, `message` (`MessageViewport`), `notification` (`NotificationViewport`), `Alert`, `Popconfirm`, `Progress` (`line`/`steps`/`circle`/`dashboard`), `Result`, `Skeleton` (+ atomic primitives), `Spin`, `Watermark`
  7. **Signature Motion (7 primitives):** `SamaritanVoice`, `ApertureReveal`, `ScrambleText`, `PulseTriangle`, `DataCorridor`, `GlitchLayer`, `OpticalBezel`

### Interactive Documentation Studio (4 App Router Pages)
- **`/` (`Overview`):** Library showcase, release-control composite demo, and 7-category catalog entry grid.
- **`/components` (`Components`):** Full 67-module interactive workbench with sticky sidebar index, category & keyword filtering, live preview + copyable TSX toggles (`SpecimenBlock`), and deep-link hash scrolling.
- **`/templates` (`Templates`):** Three real-world enterprise archetypes validating cross-component ergonomics: **Cloud Operations Console**, **Provisioning & Access Wizard**, and **Governance & Audit Hub**.
- **`/foundations` (`Foundations`):** Interactive dual-polarity color token copier, 4/6/8/10px concentric radius specification, typography scale, and locked 0.5× motion curve reference.
- **Global `StudioShell`:** Persistent header with `⌘K` Command Palette indexing all 67 modules, global density (`SM / MD / LG`), polarity switch (`CLINICAL` / `OBSIDIAN`), and optional acoustic toggle (`SFX`).

## Key Design & Engineering Trade-Offs

### 1. Semantic Dual-Polarity Tokens & WCAG Contrast Ladder (Zero Per-Component Theme Props)
Large-scale products cannot thread theme props through every widget. All surfaces, ink levels, borders, recessed input wells, shadows, and semantic states resolve via CSS variables under `[data-sam-theme="clinical"]` and `[data-sam-theme="obsidian"]`, supporting instant global or subtree polarity switching.

In **Obsidian Dark**, surfaces follow a calibrated 5-tier luminance elevation ladder engineered for fatigue-free all-day use:
- **Canvas** (`#0B0E14`) → **Card Surface** (`#141923`, border `#323D52`) → **Elevated Controls / Buttons / Tags** (`#1E2534`) vs. **Recessed Input Wells** (`#0B0E15` with inset shadow + `#52617D` control border achieving `>= 3:1` WCAG non-text contrast, hovering to `#7487AB`) → **Alloy Headers** (`#1F2737`) → **Floating Overlays** (`#1A2130`).
- **Typography & Crimson Split:** Secondary (`#BCC6D8`, ~10.6:1) and tertiary (`#909DB3`, ~6.7:1) inks stay legible without glare, while crimson separates solid fill (`--sam-accent: #E5161B` with white text) from luminous dark-mode text crimson (`--sam-accent-text: #FF5459`, ~5.9:1 WCAG AA).

### 2. Canonical 6px Concentric Machined Corner Geometry
Pure `0px` edges feel overly severe for everyday productivity software, while pill radii dilute Samaritan's architectural character. The system locks permanently to a single concentric 4-tier radius scale centered on **6px** interactive controls (with no runtime corner switcher):
- `--sam-radius-xs: 4px` (Checkbox, multi-select tags, badges, Switch thumb, Select option pills)
- `--sam-radius-sm: 6px` (Button, Input/TextArea/OTP, Select trigger, Switch track, Card tabs)
- `--sam-radius-md: 8px` (Card, Select menu, Message toast, Specimen containers)
- `--sam-radius-lg: 10px` (Modal, Drawer viewport-facing edge, Command Palette)

Nested controls obey `outerRadius = innerRadius + inset`, while focus underlines inset by `calc(var(--sam-radius-sm) * 0.5)` so animations never overhang curved corners.

### 3. Typography Split for All-Day Enterprise Legibility
Pure monospace interfaces fatigue readers across dense tables and forms. Samaritan UI pairs **Chakra Petch** (squared-geometric institutional headings, labels, buttons, tabs), **IBM Plex Sans** (long-form copy, form inputs, options, dialogs), and **IBM Plex Mono / Share Tech Mono** (strict `tabular-nums` metrics, OTP fields, pagination, telemetry codes).

### 4. Locked 0.5× GPU-Composited Motion Physics & Asymmetric Smooth Exits
- **Single locked timing cadence with dedicated exit easing:** Entrances use crisp ease-out deceleration (`[0.22, 1, 0.36, 1]`, `100ms–210ms`) while exits use a smooth symmetric ease-in-out acceleration curve (`[0.4, 0, 0.2, 1]`, `150ms–200ms`) so closing surfaces glide smoothly out of rest rather than suffering an abrupt frame-1 opacity cliff. Honors OS `prefers-reduced-motion` with no user speed toggle.
- **Presence-safe lifecycle:** All `AnimatePresence` children carry explicit keys; staggered groups (`FloatButtonGroup`) coordinate enter/exit via variants without prematurely fading their wrapper; dismissibles (`Alert`, `Tag`) defer `onClose` until `onExitComplete`; and dynamic lists (`Upload`, `Transfer`) keep `AnimatePresence` permanently mounted so removing the final item still animates smoothly.
- **Compositor-only transforms:** Focus baselines (`scaleX`), Drawers (`translate3d`), Modals/Popovers/Selects (`scale` + `translateY` + `opacity`), Toast/Notification drain bars (`scaleX`), and shared-layout tab/segmented pills (`layoutId` / `layout="position"`) avoid layout thrash to maintain fluid 60–120fps responsiveness.
- **High-stiffness critically damped springs (`SAMARITAN_SPRINGS`):** Indicators (`680 / 46 / 0.65`), tactile shuttles (`740 / 44 / 0.55`), and surfaces (`560 / 44 / 0.7`) deliver zero-overshoot, smoothly interruptible motion.

### 5. SSR, Hydration & Build Stability
- All interactive components are marked `"use client";`, avoid non-deterministic `Math.random()` or live wall-clock divergence on initial render (e.g., `StatisticCountdown` accepts deterministic remaining seconds), and wrap `useSearchParams()` boundaries in `<Suspense>` for Next.js 15 static prerendering.
- `package.json` pins `tailwindcss@4.0.9`, `@tailwindcss/postcss@4.0.9`, and `pnpm.overrides["magic-string"] = "0.30.17"` to maintain CommonJS compatibility on Node 20.18.x during `next build`.
