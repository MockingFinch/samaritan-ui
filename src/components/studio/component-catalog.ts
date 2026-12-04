export type CatalogCategoryId =
  | "general"
  | "layout"
  | "navigation"
  | "data-entry"
  | "data-display"
  | "feedback"
  | "motion";

export interface CatalogEntry {
  id: string;
  name: string;
  category: CatalogCategoryId;
  summary: string;
}

export const CATALOG_CATEGORIES: Array<{
  id: CatalogCategoryId;
  code: string;
  label: string;
  description: string;
}> = [
  {
    id: "general",
    code: "01",
    label: "General",
    description: "Buttons, typography, floating triggers, and status emblems.",
  },
  {
    id: "layout",
    code: "02",
    label: "Layout",
    description: "24-column responsive grid, collapsible shells, flex, space, dividers, and affix.",
  },
  {
    id: "navigation",
    code: "03",
    label: "Navigation",
    description: "Shared-layout sliding tabs, menus, steps, breadcrumbs, dropdowns, anchors, and pagination.",
  },
  {
    id: "data-entry",
    code: "04",
    label: "Data Entry",
    description: "18 accessible form controls with validation, recessed dark wells, and aperture pickers.",
  },
  {
    id: "data-display",
    code: "05",
    label: "Data Display",
    description: "Enterprise tables, cards, trees, calendars, segmented controls, statistics, tours, and popovers.",
  },
  {
    id: "feedback",
    code: "06",
    label: "Feedback",
    description: "Portal modals, GPU drawers, imperative toasts & notifications, alerts, progress, skeletons, and watermarks.",
  },
  {
    id: "motion",
    code: "07",
    label: "Signature Motion",
    description: "Optional Samaritan RSVP voice display, aperture reveals, and scramble primitives.",
  },
];

export const COMPONENT_CATALOG: CatalogEntry[] = [
  // General (4)
  { id: "button", name: "Button", category: "general", summary: "7 action variants, danger hazard bar, loading spinner & ButtonGroup" },
  { id: "typography", name: "Typography", category: "general", summary: "Title, copyable Text, expandable Paragraph & Link" },
  { id: "float-button", name: "FloatButton", category: "general", summary: "Floating action trigger, staggered group & BackTop" },
  { id: "icon", name: "Icon & Markers", category: "general", summary: "StatusTriangle & ReticleMark institutional indicators" },

  // Layout (6)
  { id: "divider", name: "Divider", category: "layout", summary: "Horizontal/vertical hairline dividers with aligned labels" },
  { id: "flex", name: "Flex", category: "layout", summary: "Ergonomic flexbox layout primitive" },
  { id: "grid", name: "Grid (Row / Col)", category: "layout", summary: "24-column responsive Ant Design grid system" },
  { id: "layout", name: "Layout", category: "layout", summary: "Header, collapsible Sider, Content & Footer workspace shell" },
  { id: "space", name: "Space", category: "layout", summary: "Consistent spacing & SpaceCompact joined controls" },
  { id: "affix", name: "Affix", category: "layout", summary: "Viewport-pinned sticky elevation container" },

  // Navigation (7)
  { id: "tabs", name: "Tabs", category: "navigation", summary: "Sliding layoutId baseline + ▲, card & editable tabs" },
  { id: "menu", name: "Menu", category: "navigation", summary: "Horizontal, vertical & collapsible nested navigation" },
  { id: "dropdown", name: "Dropdown", category: "navigation", summary: "Aperture floating action menu with shortcuts & dividers" },
  { id: "breadcrumb", name: "Breadcrumb", category: "navigation", summary: "Slash & triple-slash (///) trail navigation" },
  { id: "steps", name: "Steps", category: "navigation", summary: "Horizontal/vertical progress stepper with animated beam" },
  { id: "pagination", name: "Pagination", category: "navigation", summary: "Tabular page navigator with size changer & quick jump" },
  { id: "anchor", name: "Anchor", category: "navigation", summary: "Scroll-spy section rail with sliding crimson indicator" },

  // Data Entry (18)
  { id: "input", name: "Input", category: "data-entry", summary: "Input, Password, Search, TextArea & segmented OTP" },
  { id: "input-number", name: "InputNumber", category: "data-entry", summary: "Tabular numeric field with tactile steppers" },
  { id: "auto-complete", name: "AutoComplete", category: "data-entry", summary: "Live filtered suggestion popover with match highlights" },
  { id: "select", name: "Select", category: "data-entry", summary: "Single, grouped searchable & multi-tag dropdown picker" },
  { id: "cascader", name: "Cascader", category: "data-entry", summary: "Multi-column hierarchical drill-down selector" },
  { id: "checkbox", name: "Checkbox", category: "data-entry", summary: "SVG stroke-draw checkbox, indeterminate & CheckboxGroup" },
  { id: "radio", name: "Radio", category: "data-entry", summary: "Concentric reticle radio & sliding RadioButton group" },
  { id: "switch", name: "Switch", category: "data-entry", summary: "Machined metallic shuttle gliding with spring physics" },
  { id: "slider", name: "Slider", category: "data-entry", summary: "Single & dual-thumb range slider with marks & tooltip" },
  { id: "rate", name: "Rate", category: "data-entry", summary: "Geometric triangle, diamond & star precision rating" },
  { id: "date-picker", name: "DatePicker", category: "data-entry", summary: "Interactive ISO DatePicker & hover-preview RangePicker" },
  { id: "time-picker", name: "TimePicker", category: "data-entry", summary: "3-column HH:MM:SS selector popover with NOW shortcut" },
  { id: "color-picker", name: "ColorPicker", category: "data-entry", summary: "Institutional swatches, hex input & copyable preview" },
  { id: "mentions", name: "Mentions", category: "data-entry", summary: "Caret-aware @ candidate popover inserting inline mentions" },
  { id: "transfer", name: "Transfer", category: "data-entry", summary: "Searchable dual-panel shuttle list with animated transfers" },
  { id: "tree-select", name: "TreeSelect", category: "data-entry", summary: "Expandable hierarchical tree inside searchable select" },
  { id: "upload", name: "Upload", category: "data-entry", summary: "Diagonal-hatched dragger bay & animated file progress" },
  { id: "form", name: "Form", category: "data-entry", summary: "useForm state & async validation with animated errors" },

  // Data Display (20)
  { id: "table", name: "Table", category: "data-display", summary: "Sortable, searchable, selectable, expandable enterprise grid" },
  { id: "card", name: "Card", category: "data-display", summary: "Alloy header container, hover beam & hatched skeleton" },
  { id: "segmented", name: "Segmented", category: "data-display", summary: "Shared-layout gliding option selector" },
  { id: "statistic", name: "Statistic", category: "data-display", summary: "Animated KPI count-up, trend deltas & Countdown" },
  { id: "descriptions", name: "Descriptions", category: "data-display", summary: "Structured bordered & borderless key-value grids" },
  { id: "collapse", name: "Collapse", category: "data-display", summary: "Smooth GPU accordion & multi-panel collapsible blocks" },
  { id: "tree", name: "Tree", category: "data-display", summary: "Checkable, searchable hierarchy with guide hairlines" },
  { id: "calendar", name: "Calendar", category: "data-display", summary: "Monthly/yearly interactive calendar with custom events" },
  { id: "timeline", name: "Timeline", category: "data-display", summary: "Vertical & alternate audit feed with pending pulse" },
  { id: "tag", name: "Tag", category: "data-display", summary: "Semantic, closable, CheckableTag & bracket/slash pills" },
  { id: "badge", name: "Badge", category: "data-display", summary: "Count pills, pulsing status dots & corner Ribbon" },
  { id: "avatar", name: "Avatar", category: "data-display", summary: "Machined square avatars, status dot & AvatarGroup" },
  { id: "list", name: "List", category: "data-display", summary: "Structured rows, grid lists & ListItemMeta" },
  { id: "popover", name: "Popover", category: "data-display", summary: "Rich aperture floating panel with alloy title strip" },
  { id: "tooltip", name: "Tooltip", category: "data-display", summary: "90ms ultra-snappy inverse hover/focus tooltip" },
  { id: "carousel", name: "Carousel", category: "data-display", summary: "Directional GPU slide deck with segmented progress dots" },
  { id: "image", name: "Image", category: "data-display", summary: "Lightbox preview with zoom, 90° rotate & reset" },
  { id: "qr-code", name: "QRCode", category: "data-display", summary: "Deterministic SVG matrix QR with status overlays" },
  { id: "empty", name: "Empty", category: "data-display", summary: "Diagonal-hatched empty state frame with CTA slot" },
  { id: "tour", name: "Tour", category: "data-display", summary: "Live DOM-measuring spotlight onboarding walkthrough" },

  // Feedback (11)
  { id: "modal", name: "Modal", category: "feedback", summary: "Portal aperture dialog with crimson beam & async confirm" },
  { id: "drawer", name: "Drawer", category: "feedback", summary: "Pure GPU translate3d 4-edge slide-over workspace" },
  { id: "message", name: "Message (Toast)", category: "feedback", summary: "Imperative top-center stack with auto-drain timer bar" },
  { id: "notification", name: "Notification", category: "feedback", summary: "Corner-stacked alloy cards with actions & drain bar" },
  { id: "alert", name: "Alert", category: "feedback", summary: "Inline semantic banners with closable exit & hazard bar" },
  { id: "popconfirm", name: "Popconfirm", category: "feedback", summary: "Anchored inline confirmation popover for critical actions" },
  { id: "progress", name: "Progress", category: "feedback", summary: "Hatched linear, segmented steps, circle & dashboard gauge" },
  { id: "result", name: "Result", category: "feedback", summary: "Full-state success, error, warning & 403/404/500 views" },
  { id: "skeleton", name: "Skeleton", category: "feedback", summary: "Diagonal-hatched shimmer placeholders for any layout" },
  { id: "spin", name: "Spin", category: "feedback", summary: "Counter-rotating concentric reticle spinner & overlay" },
  { id: "watermark", name: "Watermark", category: "feedback", summary: "Theme-aware repeating diagonal canvas watermark" },

  // Signature Motion (1 featured group)
  { id: "samaritan-voice", name: "SamaritanVoice & Motion", category: "motion", summary: "Signature RSVP cadence display, ApertureReveal & ScrambleText" },
];
