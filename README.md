<div align="center">

<br />

<img src="./docs/assets/mark.svg" alt="Samaritan UI" width="42" height="36" />

# SAMARITAN UI

### Precision Enterprise React & Next.js Component Library

**67 Ant-Design-scale components forged with dual-polarity contrast, concentric 6px machined geometry, and silky 0.5× GPU-composited motion.**

<p>
  <a href="https://mockingfinch.github.io/samaritan-ui/"><img src="https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-E5161B?style=flat-square&labelColor=141923" alt="Live Demo on GitHub Pages" /></a>
  <img src="https://img.shields.io/badge/Modules-67%20Components-E5161B?style=flat-square&labelColor=141923" alt="67 Modules" />
  <img src="https://img.shields.io/badge/React-19-F3F5F8?style=flat-square&labelColor=141923" alt="React 19" />
  <img src="https://img.shields.io/badge/Next.js-15-F3F5F8?style=flat-square&labelColor=141923" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&labelColor=141923" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Motion-Framer%20Motion%2012-10B981?style=flat-square&labelColor=141923" alt="Framer Motion 12" />
  <img src="https://img.shields.io/badge/License-MIT-94A3B8?style=flat-square&labelColor=141923" alt="MIT License" />
</p>

<p>
  <a href="https://mockingfinch.github.io/samaritan-ui/"><strong>Live Studio Demo</strong></a> &nbsp;·&nbsp;
  <a href="#motion-choreography-in-action"><strong>Live Motion</strong></a> &nbsp;·&nbsp;
  <a href="#why-samaritan-ui"><strong>Why Samaritan</strong></a> &nbsp;·&nbsp;
  <a href="#enterprise-application-templates"><strong>Enterprise Templates</strong></a> &nbsp;·&nbsp;
  <a href="#complete-67-module-catalog"><strong>67 Components</strong></a> &nbsp;·&nbsp;
  <a href="#quick-start"><strong>Quick Start</strong></a> &nbsp;·&nbsp;
  <a href="./docs/architecture.md"><strong>Architecture</strong></a>
</p>

<br />

<img src="./docs/assets/hero-split-banner.png" alt="Samaritan UI — Clinical Light and Obsidian Dark Dual-Polarity Showcase" width="100%" />

<sub><em>Left: <strong>Clinical Light</strong> &nbsp;·&nbsp; Right: <strong>Obsidian Dark</strong> — One semantic CSS variable layer, zero per-component theme props.</em></sub>

</div>

<br />

---

## Why Samaritan UI?

Most design systems force a painful trade-off: **generic enterprise kits** that feel stiff and forgettable, or **flashy demo libraries** that fall apart the moment you need a sortable data grid, a multi-step validating form, or a dark mode readable for eight hours straight.

**Samaritan UI** bridges both worlds. Inspired by the crisp institutional geometry and kinetic precision of *Person of Interest*'s Samaritan visual language—and re-engineered from first principles for real commercial web software—it ships everything you need to build full-scale SaaS consoles, developer platforms, financial dashboards, and internal tools out of the box.

| Pillar | What You Get in Production |
| :--- | :--- |
| **67 Complete Modules** | Full Ant-Design-scale breadth across 7 domains: enterprise `Table`, `Form` + `useForm`, `DatePicker`/`RangePicker`, `Cascader`, `TreeSelect`, `Transfer`, `Calendar`, `Tour`, `Modal`, `Drawer`, `Notification`, and `Toast`. |
| **Fluid 0.5× GPU Motion — Both Ways** | Crisp ease-out entrances (`100–210ms`) paired with calibrated symmetric exits (`150–200ms`, `cubic-bezier(0.4, 0, 0.2, 1)`) and zero-overshoot springs—so closing every drawer, modal, menu, notification, alert, and floating dock feels just as tactile as opening it. |
| **Fatigue-Free Dual Polarity** | Instant **Clinical Light** ↔ **Obsidian Dark** switching powered by CSS variables. Obsidian Dark uses a 5-tier luminance ladder with recessed input wells, `>= 3.2:1` WCAG non-text borders, and split luminous crimson text (`#FF5459`, ~5.9:1 AA). |
| **Concentric 6px Machined Corners** | Approachable yet unmistakable: locked `4px / 6px / 8px / 10px` concentric geometry (`outerRadius = innerRadius + inset`) paired with **Chakra Petch** display headers, **IBM Plex Sans** UI copy, and tabular **IBM Plex Mono** telemetry. |
| **Zero-Clipping Floating Portals** | Every picker, select, cascader, dropdown, and confirmation popover renders via a shared viewport-clamped portal (`z-[75]`) with automatic top/bottom flip—never clipped inside cards, modals, drawers, or scroll containers. |

---

## Motion Choreography in Action

Every interaction runs strictly on GPU-composited transforms and opacity, respects OS `prefers-reduced-motion`, and preserves smooth velocity on rapid clicks.

### 1. Dual-Polarity Workbench, Shared-Layout Springs & Overlays
*Instant Clinical ↔ Obsidian switching, `Segmented` shuttle, shared-`layoutId` `Tabs` baseline + `▲`, corner `Notification` precision beam, pure-GPU `Drawer`, and portal `Modal` + `Toast`.*

<div align="center">
  <img src="./docs/assets/motion-core.gif" alt="Samaritan UI Core Motion Reel — Theme Switching, Tabs, Switch, Notification, Drawer, and Modal" width="100%" />
</div>

<br />

### 2. Micro-Interactions, Command Search & Presence Lifecycles
*`FloatButtonGroup` bottom-to-top bloom & staggered downward fold, `⌘K` Command Palette jump across all 67 modules, 4-corner `Notification` slide-in/slide-out, and `Alert` height-collapse dismiss.*

<div align="center">
  <img src="./docs/assets/motion-components.gif" alt="Samaritan UI Component Choreography — FloatButtonGroup, Command Palette, Notifications, and Alert Collapse" width="100%" />
</div>

<br />

### 3. Full-Scale Enterprise Product Workflows
*Expandable `Table` rows, slide-over GPU `Drawer` record editor, 3-step `Provisioning Wizard` (`Steps` beam + `Transfer`), and `Governance Hub` (`Calendar` compliance gates + spotlight `Tour`).*

<div align="center">
  <img src="./docs/assets/motion-templates.gif" alt="Samaritan UI Enterprise Templates — Cloud Ops Console, Provisioning Wizard, and Governance Hub" width="100%" />
</div>

---

## Enterprise Application Templates

The included interactive studio ships **three complete commercial application blueprints** assembled purely from Samaritan UI modules—proving density, keyboard flow, and visual hierarchy at production scale.

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/template-cloud-ops.png" alt="Cloud Operations Console Template in Obsidian Dark" width="100%" />
      <br />
      <strong>Cloud Operations Console (Obsidian Dark)</strong><br />
      <sub>Collapsible <code>Layout.Sider</code>, nested <code>Menu</code>, <code>Breadcrumb</code>, <code>Statistic</code> &amp; <code>Progress</code> KPIs, sortable/filterable/selectable/expandable <code>Table</code>, <code>Popconfirm</code> bulk drain, <code>Drawer</code> policy editor, and <code>Modal</code> deployment flow.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/template-governance.png" alt="Governance & Audit Hub Template in Clinical Light" width="100%" />
      <br />
      <strong>Governance &amp; Audit Hub (Clinical Light)</strong><br />
      <sub>Interactive <code>Calendar</code> paired with clickable compliance gates, searchable checkable <code>Tree</code> IAM matrix, immutable <code>Timeline</code>, deterministic SVG <code>QRCode</code> MFA pairing, canvas <code>Watermark</code>, and live DOM-measuring <code>Tour</code>.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/assets/components-catalog.png" alt="Interactive 67-Module Component Studio" width="100%" />
      <br />
      <strong>Interactive 67-Module Studio (<code>/components</code>)</strong><br />
      <sub>Live previews, <code>LIVE / TSX</code> code toggle with one-click copy, sticky category index, instant keyword filter, global <code>SM / MD / LG</code> density control, and <code>⌘K</code> quick jump.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/assets/foundations-tokens.png" alt="Dual-Polarity Design Tokens & System Specification" width="100%" />
      <br />
      <strong>Design Tokens &amp; Foundations (<code>/foundations</code>)</strong><br />
      <sub>Click-to-copy Clinical &amp; Obsidian semantic variables, concentric <code>4px / 6px / 8px / 10px</code> corner anatomy, 3-font typography scale, and locked 0.5× motion specifications.</sub>
    </td>
  </tr>
</table>

---

## Quick Start

Run the full interactive documentation studio, component workbench, and enterprise templates locally in under a minute:

```bash
git clone https://github.com/MockingFinch/samaritan-ui.git
cd samaritan-ui
pnpm install
pnpm dev
```

Open **`http://localhost:3000`** (or build for production with `pnpm typecheck && pnpm build && pnpm start -p 3088`).

### Explore the 4 Studio Routes

| Route | Purpose |
| :--- | :--- |
| **`/`** | Executive overview, live Release Control composite preview, and 7-category catalog entry grid |
| **`/components`** | Interactive workbench for all **67 modules** with `LIVE` / `TSX` switcher, category pills, and search |
| **`/templates`** | Full-scale **Cloud Operations Console**, **Provisioning & Access Wizard**, and **Governance & Audit Hub** |
| **`/foundations`** | Dual-polarity token copier, concentric corner spec, typography scale, and motion physics reference |

---

## Clean Developer Ergonomics

Wrap your app once with `<ConfigProvider>`—every component automatically inherits polarity (`clinical` / `obsidian`), density (`sm` / `md` / `lg`), reduced-motion accessibility, and global toast/notification portals.

```tsx
"use client";

import {
  ConfigProvider,
  Card,
  Form,
  FormItem,
  useForm,
  Input,
  Select,
  DatePicker,
  Switch,
  Button,
  notification,
} from "@/design-system";

export function ReleasePolicyForm() {
  const [form] = useForm<{ service: string; region: string; cutover: string }>();

  return (
    <ConfigProvider defaultTheme="obsidian" defaultSize="md">
      <Card title="Release Configuration" code="PROD-01">
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => {
            notification.success({
              title: "Release Queued",
              code: "REL-204",
              description: `${values.service} scheduled in ${values.region} on ${values.cutover}.`,
            });
          }}
        >
          <FormItem name="service" label="Service Identifier" rules={[{ required: true }]}>
            <Input placeholder="inference-gateway-prod" allowClear />
          </FormItem>

          <FormItem name="region" label="Primary Region" rules={[{ required: true }]}>
            <Select
              showSearch
              options={[
                { value: "us-east-1", label: "US East (Virginia)" },
                { value: "eu-central-1", label: "EU Central (Frankfurt)" },
                { value: "ap-northeast-1", label: "AP Northeast (Tokyo)" },
              ]}
            />
          </FormItem>

          <FormItem name="cutover" label="Cutover Date">
            <DatePicker />
          </FormItem>

          <div className="flex items-center justify-between pt-2">
            <Switch defaultChecked checkedChildren="mTLS" unCheckedChildren="OFF" />
            <Button type="submit" variant="primary">
              Publish Release
            </Button>
          </div>
        </Form>
      </Card>
    </ConfigProvider>
  );
}
```

---

## Complete 67-Module Catalog

Every component is written in strict TypeScript (`"use client"`, zero `any`, SSR/hydration-safe) and re-exported from [`src/design-system/index.ts`](./src/design-system/index.ts).

| # | Category | Count | Included Components & Sub-Components |
| :-: | :--- | :-: | :--- |
| **01** | **General** | 4 | `Button` (`ButtonGroup`), `Typography` (`Title`, `Text`, `Paragraph`, `Link`), `FloatButton` (`FloatButtonGroup`, `BackTop`), `Icon` (`StatusTriangle`, `ReticleMark`) |
| **02** | **Layout** | 6 | `Divider`, `Flex`, `Grid` (`Row`, `Col` 24-col responsive), `Layout` (`Header`, `Sider`, `Content`, `Footer`), `Space` (`SpaceCompact`), `Affix` |
| **03** | **Navigation** | 7 | `Tabs` (`line`, `card`, `editable-card`), `Menu` (`horizontal`, `vertical`, `inline`), `Dropdown`, `Breadcrumb` (`default`, `slash`), `Steps`, `Pagination`, `Anchor` |
| **04** | **Data Entry** | 18 | `Input` (`Password`, `Search`, `TextArea`, `OTP`), `InputNumber`, `AutoComplete`, `Select`, `Cascader`, `Checkbox` (`CheckboxGroup`), `Radio` (`RadioGroup`, `RadioButton`), `Switch`, `Slider`, `Rate`, `DatePicker` (`RangePicker`), `TimePicker`, `ColorPicker`, `Mentions`, `Transfer`, `TreeSelect`, `Upload`, `Form` (`FormItem`, `useForm`) |
| **05** | **Data Display** | 20 | `Table`, `Card` (`CardMeta`, `CardGrid`), `Segmented`, `Statistic` (`StatisticCountdown`), `Descriptions`, `Collapse`, `Tree`, `Calendar`, `Timeline`, `Tag` (`CheckableTag`), `Badge` (`BadgeRibbon`), `Avatar` (`AvatarGroup`), `List` (`ListItem`, `ListItemMeta`), `Popover`, `Tooltip`, `Carousel`, `Image`, `QRCode`, `Empty`, `Tour` |
| **06** | **Feedback** | 11 | `Modal`, `Drawer`, `message` (`MessageViewport`), `notification` (`NotificationViewport`), `Alert`, `Popconfirm`, `Progress`, `Result`, `Skeleton` (+ atomic placeholders), `Spin`, `Watermark` |
| **07** | **Signature Motion** | 1 group (7 primitives) | `SamaritanVoice`, `ApertureReveal`, `ScrambleText`, `PulseTriangle`, `DataCorridor`, `GlitchLayer`, `OpticalBezel` |

---

## Documentation & Engineering Specs

- [**Architecture & Engineering Decisions**](./docs/architecture.md) — Dual-polarity contrast ladder, concentric corner math, asymmetric exit physics, floating portal architecture, and SSR/Next.js 15 safety.
- [**Broadcast Visual & Motion Study**](./docs/design-system-study.md) — Frame-by-frame motion and visual grammar study translating institutional VFX principles into ergonomic everyday web UI.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) · React 19 · TypeScript 5.7 (strict)
- **Styling:** Tailwind CSS v4 · Semantic CSS Custom Properties (`[data-sam-theme]`)
- **Motion & Audio:** Framer Motion 12 · Pure Web Audio API optional tactile clicks
- **Typography & Icons:** `Chakra Petch` · `IBM Plex Sans` · `IBM Plex Mono` · `Share Tech Mono` · Lucide React

## License

Released under the [MIT License](./LICENSE).
