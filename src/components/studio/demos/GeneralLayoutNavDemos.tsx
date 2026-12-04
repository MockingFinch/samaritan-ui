"use client";

import React, { useRef, useState } from "react";
import {
  Activity,
  ArrowUp,
  Bell,
  ChevronDown,
  Cloud,
  Copy,
  Cpu,
  Database,
  Download,
  FileCode2,
  FolderGit2,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Server,
  Settings,
  Shield,
  Terminal,
  Trash2,
  Users,
} from "lucide-react";
import {
  Affix,
  Anchor,
  Breadcrumb,
  Button,
  ButtonGroup,
  Col,
  Content,
  Divider,
  Dropdown,
  Flex,
  FloatButton,
  FloatButtonGroup,
  BackTop,
  Footer,
  Header,
  Input,
  Layout,
  Link,
  Menu,
  Pagination,
  Paragraph,
  ReticleMark,
  Row,
  Sider,
  Space,
  SpaceCompact,
  StatusTriangle,
  Steps,
  Tabs,
  Tag,
  Text,
  Title,
  message,
  type DropdownMenuItem,
  type MenuItem,
  type TabItem,
} from "@/design-system";
import { SpecimenBlock } from "@/components/studio/CodeSnippet";

export interface DemoSectionProps {
  visibleIds?: Set<string>;
}

/* ============================================================================
 * 01 // GENERAL
 * ============================================================================ */

function ButtonSpecimen() {
  const [loading, setLoading] = useState(false);

  const triggerLoad = () => {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      message.success("Deployment manifest validated");
    }, 1100);
  };

  return (
    <SpecimenBlock
      id="button"
      index="01"
      name="Button"
      category="GENERAL"
      motionTag="0.5× tactile spring · 120fps press"
      description="Seven action variants covering surgical crimson primary, machined alloy default, inverse obsidian, dashed, ghost, text, and link styles—plus danger hazard bars, reticle spinners, and attached ButtonGroups."
      code={`<Button variant="primary" icon={<Rocket className="w-3.5 h-3.5" />}>Deploy Release</Button>
<Button variant="default">Inspect Diff</Button>
<Button variant="obsidian">Switch Cluster</Button>
<Button variant="primary" danger>Terminate Node</Button>
<ButtonGroup attached>
  <Button>Overview</Button>
  <Button>Metrics</Button>
  <Button>Logs</Button>
</ButtonGroup>`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" icon={<Rocket className="w-3.5 h-3.5" />}>
            Primary Action
          </Button>
          <Button variant="default">Default Button</Button>
          <Button variant="obsidian">Obsidian Inverse</Button>
          <Button variant="dashed" icon={<Plus className="w-3.5 h-3.5" />}>
            Dashed Add
          </Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="text">Text</Button>
          <Button variant="link">Link Action</Button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" danger icon={<Trash2 className="w-3.5 h-3.5" />}>
            Delete Cluster
          </Button>
          <Button variant="default" danger>
            Revoke Token
          </Button>
          <Button
            variant="primary"
            loading={loading}
            onClick={triggerLoad}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            {loading ? "Validating..." : "Trigger Loading"}
          </Button>
          <Button disabled>Disabled</Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--sam-border-subtle)]">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>

          <ButtonGroup attached>
            <Button variant="default" onClick={() => message.info("View: Topology")}>
              Topology
            </Button>
            <Button variant="default" onClick={() => message.info("View: Telemetry")}>
              Telemetry
            </Button>
            <Button variant="default" onClick={() => message.info("View: Audit")}>
              Audit
            </Button>
          </ButtonGroup>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function TypographySpecimen() {
  return (
    <SpecimenBlock
      id="typography"
      index="02"
      name="Typography"
      category="GENERAL"
      motionTag="Chakra Petch display · IBM Plex Sans · tabular mono"
      description="Institutional display headings paired with high-legibility IBM Plex Sans body text, copyable inline codes, keyboard keycaps, and expandable multi-line ellipsis paragraphs."
      code={`<Title level={3}>Infrastructure Policy Overview</Title>
<Text copyable code>sam_live_98f2a10c4e</Text>
<Text keyboard>⌘K</Text>
<Paragraph ellipsis={{ rows: 2, expandable: true }}>...</Paragraph>`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <Title level={1} className="!m-0">
            H1 // Control Plane
          </Title>
          <Title level={2} className="!m-0">
            H2 // Cluster Federation
          </Title>
          <Title level={3} className="!m-0">
            H3 // Regional Failover
          </Title>
          <Title level={4} className="!m-0">
            H4 // Release Pipeline
          </Title>
          <Title level={5} className="!m-0">
            H5 // Health Probes
          </Title>
        </div>

        <div className="space-y-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Text strong>Strong Emphasis</Text>
            <Text type="secondary">Secondary</Text>
            <Text type="success">Operational</Text>
            <Text type="warning">Degraded</Text>
            <Text type="danger">Critical</Text>
            <Text mark>Highlighted</Text>
            <Text delete>Deprecated</Text>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Text code copyable>
              prod-us-east-1-gateway
            </Text>
            <Text keyboard>⌘</Text>
            <Text keyboard>K</Text>
            <Link
              href="#typography"
              onClick={(e) => {
                e.preventDefault();
                message.info("Opened documentation specification");
              }}
            >
              Read API Reference →
            </Link>
          </div>

          <Paragraph
            type="secondary"
            ellipsis={{ rows: 2, expandable: true }}
            className="!mb-0 text-sm"
          >
            Samaritan UI separates high-frequency tabular data from narrative documentation by pairing wide-tracked Chakra Petch institutional headers with crisp IBM Plex Sans copy. Expandable paragraphs clip cleanly without shifting surrounding cards and toggle smoothly on demand for dense audit descriptions or incident postmortems.
          </Paragraph>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function FloatButtonSpecimen() {
  const scrollBoxRef = useRef<HTMLDivElement>(null);

  return (
    <SpecimenBlock
      id="float-button"
      index="03"
      name="FloatButton"
      category="GENERAL"
      motionTag="0.5× staggered group · scroll-aware BackTop"
      description="Floating corner action triggers, expandable FloatButtonGroup tool docks, and scroll-aware BackTop rendered inside a bounded preview viewport."
      code={`<FloatButtonGroup trigger="click" type="primary" icon={<Plus />}>
  <FloatButton icon={<HelpCircle />} tooltip="Help Center" />
  <FloatButton icon={<Bell />} badge={{ count: 3 }} tooltip="Alerts" />
</FloatButtonGroup>
<BackTop visibilityHeight={120} />`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative h-60 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 flex flex-col justify-between">
          <div>
            <span className="sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
              CONTAINED WORKSPACE PREVIEW
            </span>
            <p className="text-xs text-[var(--sam-text-secondary)] mt-1 max-w-xs">
              Click the floating primary trigger on the bottom-right to expand stacked quick actions.
            </p>
          </div>

          <div className="flex items-end justify-between">
            <FloatButton
              fixed={false}
              icon={<HelpCircle className="w-4 h-4" />}
              description="DOCS"
              tooltip="Open inline docs"
              onClick={() => message.info("Help drawer requested")}
            />

            <FloatButtonGroup
              fixed={false}
              trigger="click"
              type="primary"
              icon={<Plus className="w-4 h-4" />}
              tooltip="Quick Actions"
            >
              <FloatButton
                fixed={false}
                icon={<Bell className="w-4 h-4" />}
                badge={{ count: 4 }}
                tooltip="4 unread alerts"
                onClick={() => message.warning("4 active cluster alerts")}
              />
              <FloatButton
                fixed={false}
                icon={<Terminal className="w-4 h-4" />}
                tooltip="Launch Console"
                onClick={() => message.info("Terminal session ready")}
              />
              <FloatButton
                fixed={false}
                icon={<Download className="w-4 h-4" />}
                tooltip="Export Telemetry"
                onClick={() => message.success("Telemetry bundle queued")}
              />
            </FloatButtonGroup>
          </div>
        </div>

        <div className="relative h-56 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] overflow-hidden">
          <div
            ref={scrollBoxRef}
            className="h-full overflow-y-auto p-4 space-y-2.5"
          >
            <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-accent-text)]">
              SCROLL DOWN INSIDE THIS BOX TO REVEAL BACKTOP ↓
            </div>
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="text-[var(--sam-text-primary)] font-medium">
                  Event Log Entry #{String(i + 101)}
                </span>
                <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
                  200 OK · 14ms
                </span>
              </div>
            ))}
          </div>
          <div className="absolute right-3 bottom-3">
            <BackTop
              fixed={false}
              visibilityHeight={40}
              target={() => scrollBoxRef.current}
              icon={<ArrowUp className="w-4 h-4" />}
              tooltip="Scroll to top"
            />
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function IconSpecimen() {
  return (
    <SpecimenBlock
      id="icon"
      index="04"
      name="Icon & Markers"
      category="GENERAL"
      motionTag="Heartbeat pulse · machined corner ticks"
      description="Signature institutional indicators: StatusTriangle for live system heartbeat states and ReticleMark optical frames for high-signal metric and workflow icons."
      code={`<StatusTriangle mode="idle" />
<StatusTriangle mode="active" glow />
<StatusTriangle mode="alert" glow />
<ReticleMark icon={<Shield className="w-4 h-4" />} tone="accent" active />`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
          <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)] mb-3">
            STATUS TRIANGLE MODES
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {(["idle", "active", "alert", "solid", "muted"] as const).map((m) => (
              <div key={m} className="flex items-center gap-2">
                <StatusTriangle mode={m} size={14} glow={m === "alert" || m === "active"} />
                <span className="sam-font-telemetry text-xs uppercase text-[var(--sam-text-secondary)]">
                  {m}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
          <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)] mb-3">
            RETICLE MARK FRAMES
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ReticleMark icon={<Cpu className="w-4 h-4" />} tone="default" />
            <ReticleMark icon={<Shield className="w-4 h-4" />} tone="accent" active />
            <ReticleMark icon={<Server className="w-4 h-4" />} tone="success" />
            <ReticleMark icon={<Activity className="w-4 h-4" />} tone="warning" />
            <ReticleMark icon={<Lock className="w-4 h-4" />} tone="error" active />
            <ReticleMark icon={<Database className="w-4 h-4" />} tone="obsidian" />
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

export function GeneralDemos({ visibleIds }: DemoSectionProps) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);
  return (
    <div className="space-y-6">
      {show("button") && <ButtonSpecimen />}
      {show("typography") && <TypographySpecimen />}
      {show("float-button") && <FloatButtonSpecimen />}
      {show("icon") && <IconSpecimen />}
    </div>
  );
}

/* ============================================================================
 * 02 // LAYOUT
 * ============================================================================ */

function DividerSpecimen() {
  return (
    <SpecimenBlock
      id="divider"
      index="05"
      name="Divider"
      category="LAYOUT"
      motionTag="1px alloy hairline · directional labels"
      description="Horizontal and vertical structural hairlines supporting solid, dashed, plain, and aligned section markers."
      code={`<Divider orientation="left">Deployment Gates</Divider>
<Divider dashed>Secondary Zone</Divider>
<Space><span>Edit</span><Divider type="vertical" /><span>Audit</span></Space>`}
    >
      <div className="space-y-1">
        <Divider orientation="left">Cluster Topology</Divider>
        <p className="text-xs text-[var(--sam-text-secondary)]">
          Primary compute pools synchronize state across three availability zones with automated quorum failover.
        </p>
        <Divider dashed orientation="center">
          Security Boundary
        </Divider>
        <div className="flex items-center flex-wrap text-xs text-[var(--sam-text-primary)] py-1">
          <span>Inspect Logs</span>
          <Divider type="vertical" />
          <span>Rotate Secrets</span>
          <Divider type="vertical" />
          <span className="text-[var(--sam-accent-text)] font-medium">Revoke Access</span>
        </div>
        <Divider orientation="right" plain>
          Updated 2m ago
        </Divider>
      </div>
    </SpecimenBlock>
  );
}

function FlexSpecimen() {
  const [vertical, setVertical] = useState(false);
  const [justify, setJustify] = useState<React.CSSProperties["justifyContent"]>("space-between");

  return (
    <SpecimenBlock
      id="flex"
      index="06"
      name="Flex"
      category="LAYOUT"
      motionTag="Ergonomic CSS flex primitive"
      description="Concise flex layout container with tokenized gap presets, direction toggle, wrapping, and alignment controls."
      code={`<Flex justify="space-between" align="center" gap="md">
  <div>Node A</div>
  <div>Node B</div>
  <div>Node C</div>
</Flex>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={vertical ? "primary" : "default"}
            onClick={() => setVertical((v) => !v)}
          >
            Direction: {vertical ? "Vertical" : "Horizontal"}
          </Button>
          {(["flex-start", "center", "space-between", "flex-end"] as const).map((j) => (
            <Button
              key={j}
              size="sm"
              variant={justify === j ? "obsidian" : "default"}
              onClick={() => setJustify(j)}
            >
              {j}
            </Button>
          ))}
        </div>

        <Flex
          vertical={vertical}
          justify={justify}
          align={vertical ? "stretch" : "center"}
          gap="sm"
          className="p-4 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] min-h-[112px]"
        >
          {["API Gateway", "Auth Broker", "Event Stream"].map((label, i) => (
            <div
              key={label}
              className="px-3.5 py-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-surface)] sam-font-telemetry text-xs text-[var(--sam-text-primary)]"
            >
              0{i + 1} · {label}
            </div>
          ))}
        </Flex>
      </div>
    </SpecimenBlock>
  );
}

function GridSpecimen() {
  return (
    <SpecimenBlock
      id="grid"
      index="07"
      name="Grid (Row / Col)"
      category="LAYOUT"
      motionTag="24-column responsive CSS grid"
      description="Ant Design compatible 24-column responsive grid supporting [horizontal, vertical] gutters, offsets, and sm/md/lg/xl breakpoint overrides."
      code={`<Row gutter={[12, 12]}>
  <Col span={24} md={12} lg={8}>8 / 24</Col>
  <Col span={24} md={12} lg={16}>16 / 24</Col>
</Row>`}
    >
      <div className="space-y-3">
        <Row gutter={[12, 12]}>
          {[6, 6, 6, 6].map((span, idx) => (
            <Col key={idx} span={12} md={span}>
              <div className="h-11 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] flex items-center justify-center sam-font-telemetry text-xs text-[var(--sam-text-primary)]">
                COL-{span}
              </div>
            </Col>
          ))}
        </Row>
        <Row gutter={[12, 12]}>
          <Col span={24} md={8}>
            <div className="h-11 rounded-[var(--sam-radius-sm)] border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] flex items-center justify-center sam-font-telemetry text-xs text-[var(--sam-accent-text)]">
              COL-8 (PRIMARY RAIL)
            </div>
          </Col>
          <Col span={24} md={16}>
            <div className="h-11 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-subtle)] flex items-center justify-center sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
              COL-16 (WORKSPACE CANVAS)
            </div>
          </Col>
        </Row>
        <Row gutter={[12, 12]}>
          <Col span={8} offset={4}>
            <div className="h-10 rounded-[var(--sam-radius-sm)] border border-dashed border-[var(--sam-border-control)] bg-[var(--sam-bg-subtle)] flex items-center justify-center sam-font-telemetry text-[11px] text-[var(--sam-text-secondary)]">
              SPAN 8 · OFFSET 4
            </div>
          </Col>
          <Col span={8} offset={4}>
            <div className="h-10 rounded-[var(--sam-radius-sm)] border border-dashed border-[var(--sam-border-control)] bg-[var(--sam-bg-subtle)] flex items-center justify-center sam-font-telemetry text-[11px] text-[var(--sam-text-secondary)]">
              SPAN 8 · OFFSET 4
            </div>
          </Col>
        </Row>
      </div>
    </SpecimenBlock>
  );
}

function LayoutSpecimen() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <SpecimenBlock
      id="layout"
      index="08"
      name="Layout"
      category="LAYOUT"
      motionTag="0.5× GPU collapsible Sider"
      description="Complete enterprise application shell composing Header, collapsible Sider with SiderContext, scrollable Content, and Footer."
      code={`<Layout hasSider>
  <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>...</Sider>
  <Layout>
    <Header>Workspace Console</Header>
    <Content>Main viewport</Content>
    <Footer>Status: Nominal</Footer>
  </Layout>
</Layout>`}
    >
      <div className="overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)]">
        <Layout hasSider className="min-h-[240px]">
          <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={196}
            collapsedWidth={58}
          >
            <div className="p-3 space-y-1.5">
              {[
                { icon: <LayoutDashboard className="w-3.5 h-3.5" />, label: "Overview" },
                { icon: <Server className="w-3.5 h-3.5" />, label: "Clusters" },
                { icon: <KeyRound className="w-3.5 h-3.5" />, label: "Secrets" },
                { icon: <Settings className="w-3.5 h-3.5" />, label: "Settings" },
              ].map((item, idx) => (
                <div
                  key={item.label}
                  className={
                    idx === 0
                      ? "flex items-center gap-2.5 px-2.5 py-2 rounded-[var(--sam-radius-xs)] bg-[var(--sam-accent-soft)] text-[var(--sam-accent-text)] text-xs font-medium"
                      : "flex items-center gap-2.5 px-2.5 py-2 rounded-[var(--sam-radius-xs)] text-[var(--sam-text-secondary)] text-xs"
                  }
                >
                  <span className="shrink-0">{item.icon}</span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
              ))}
            </div>
          </Sider>

          <Layout>
            <Header className="h-11 px-4 flex items-center justify-between">
              <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.12em]">
                Workspace // Production EU-West
              </span>
              <Tag color="success">HEALTHY</Tag>
            </Header>
            <Content className="p-4 bg-[var(--sam-bg-canvas)]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  ["Active Pods", "128"],
                  ["P99 Latency", "21.4ms"],
                  ["Error Budget", "99.94%"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-3"
                  >
                    <div className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
                      {k}
                    </div>
                    <div className="sam-font-display text-lg font-semibold text-[var(--sam-text-primary)] mt-0.5">
                      {v}
                    </div>
                  </div>
                ))}
              </div>
            </Content>
            <Footer className="py-2 px-4 text-[11px] text-[var(--sam-text-tertiary)] flex items-center justify-between">
              <span>Samaritan Layout Shell</span>
              <span className="sam-font-telemetry">SIDER: {collapsed ? "COLLAPSED" : "EXPANDED"}</span>
            </Footer>
          </Layout>
        </Layout>
      </div>
    </SpecimenBlock>
  );
}

function SpaceSpecimen() {
  return (
    <SpecimenBlock
      id="space"
      index="09"
      name="Space"
      category="LAYOUT"
      motionTag="Consistent rhythm · SpaceCompact seams"
      description="Tokenized horizontal/vertical spacing with optional split separators, plus SpaceCompact for seamlessly joined inputs and action triggers."
      code={`<Space size="sm" split={<Divider type="vertical" />}>
  <Tag>v2.4.0</Tag>
  <Tag color="success">Verified</Tag>
</Space>
<SpaceCompact>
  <Input placeholder="Filter service..." />
  <Button variant="primary">Run Query</Button>
</SpaceCompact>`}
    >
      <div className="space-y-4">
        <Space wrap size="sm" split={<Divider type="vertical" />}>
          <Tag color="crimson">RELEASE 2.4</Tag>
          <Tag color="success">US-EAST-1</Tag>
          <Tag color="info">CANARY 15%</Tag>
          <Text type="secondary" className="text-xs">
            3 active gates
          </Text>
        </Space>

        <div className="max-w-lg">
          <SpaceCompact block>
            <Input
              placeholder="Search service or trace ID..."
              prefix={<Search className="w-3.5 h-3.5" />}
            />
            <Button
              variant="primary"
              onClick={() => message.info("Executed compact query")}
            >
              Search
            </Button>
          </SpaceCompact>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function AffixSpecimen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  return (
    <SpecimenBlock
      id="affix"
      index="10"
      name="Affix"
      category="LAYOUT"
      motionTag="Scroll-reactive elevation shadow"
      description="Locks toolbars or contextual headers to a viewport or scroll container boundary once scrolled past offsetTop."
      code={`<Affix offsetTop={12} target={() => containerRef.current} onChange={setPinned}>
  <Button variant="obsidian">Pinned Action Bar</Button>
</Affix>`}
    >
      <div
        ref={containerRef}
        className="h-52 overflow-y-auto rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-3"
      >
        <p className="text-xs text-[var(--sam-text-secondary)]">
          Scroll inside this telemetry panel to trigger sticky elevation on the toolbar below.
        </p>

        <Affix
          offsetTop={8}
          target={() => containerRef.current}
          onChange={setPinned}
        >
          <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)]">
            <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)]">
              Incident Timeline Toolbar
            </span>
            <Tag color={pinned ? "crimson" : "default"}>
              {pinned ? "PINNED" : "IN FLOW"}
            </Tag>
          </div>
        </Affix>

        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-3 py-2 text-xs text-[var(--sam-text-secondary)]"
          >
            Checkpoint #{idx + 1} — Automated replica checksum verified across 4 shards.
          </div>
        ))}
      </div>
    </SpecimenBlock>
  );
}

export function LayoutDemos({ visibleIds }: DemoSectionProps) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);
  return (
    <div className="space-y-6">
      {show("divider") && <DividerSpecimen />}
      {show("flex") && <FlexSpecimen />}
      {show("grid") && <GridSpecimen />}
      {show("layout") && <LayoutSpecimen />}
      {show("space") && <SpaceSpecimen />}
      {show("affix") && <AffixSpecimen />}
    </div>
  );
}

/* ============================================================================
 * 03 // NAVIGATION
 * ============================================================================ */

function TabsSpecimen() {
  const [editTabs, setEditTabs] = useState<TabItem[]>([
    { key: "prod", label: "us-east-prod", children: <div className="text-xs text-[var(--sam-text-secondary)]">Primary production cluster · 99.98% uptime · 42 nodes active.</div> },
    { key: "stage", label: "eu-west-stage", children: <div className="text-xs text-[var(--sam-text-secondary)]">Staging verification fleet · release candidate v2.4.1 mounted.</div> },
  ]);
  const [activeEditKey, setActiveEditKey] = useState("prod");
  const counterRef = useRef(3);

  const handleEdit = (targetKey: string | null, action: "add" | "remove") => {
    if (action === "add") {
      const id = `cluster-${counterRef.current++}`;
      setEditTabs((prev) => [
        ...prev,
        {
          key: id,
          label: id,
          children: (
            <div className="text-xs text-[var(--sam-text-secondary)]">
              Dynamically opened workspace tab <strong className="text-[var(--sam-text-primary)]">{id}</strong>.
            </div>
          ),
        },
      ]);
      setActiveEditKey(id);
    } else if (action === "remove" && targetKey) {
      setEditTabs((prev) => {
        const next = prev.filter((t) => t.key !== targetKey);
        if (activeEditKey === targetKey && next.length > 0) {
          setActiveEditKey(next[next.length - 1].key);
        }
        return next;
      });
    }
  };

  return (
    <SpecimenBlock
      id="tabs"
      index="11"
      name="Tabs"
      category="NAVIGATION"
      motionTag="0.5× layoutId gliding beam + ▲"
      description="Shared-layout animated underline tabs with signature crimson indicator triangle, structured alloy card tabs, and editable multi-document tabs."
      code={`<Tabs
  defaultActiveKey="policy"
  showIndicatorTriangle
  items={[
    { key: "policy", label: "Policy", children: <div>...</div> },
    { key: "tokens", label: "Tokens", badge: "2FA", children: <div>...</div> },
  ]}
/>`}
    >
      <div className="space-y-6">
        <Tabs
          defaultActiveKey="policy"
          showIndicatorTriangle
          items={[
            {
              key: "policy",
              label: "Routing Policy",
              icon: <Cloud className="w-3.5 h-3.5" />,
              children: (
                <div className="p-3.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] text-xs text-[var(--sam-text-secondary)]">
                  Weighted traffic split enabled: 90% stable fleet, 10% canary release with automatic rollback on 5xx spikes.
                </div>
              ),
            },
            {
              key: "security",
              label: "Access & Keys",
              badge: "2FA",
              icon: <KeyRound className="w-3.5 h-3.5" />,
              children: (
                <div className="p-3.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] text-xs text-[var(--sam-text-secondary)]">
                  Hardware security keys enforced for all production writes. Session TTL locked to 8 hours.
                </div>
              ),
            },
            {
              key: "audit",
              label: "Audit Trail",
              icon: <FileCode2 className="w-3.5 h-3.5" />,
              children: (
                <div className="p-3.5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] text-xs text-[var(--sam-text-secondary)]">
                  Immutable event logs streaming to cold archival storage with SHA-256 chain verification.
                </div>
              ),
            },
          ]}
        />

        <div className="pt-4 border-t border-[var(--sam-border-subtle)]">
          <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)] mb-2">
            EDITABLE CARD TABS (CLICK + TO ADD OR × TO CLOSE)
          </div>
          <Tabs
            type="editable-card"
            activeKey={activeEditKey}
            onChange={setActiveEditKey}
            onEdit={handleEdit}
            items={editTabs}
          />
        </div>
      </div>
    </SpecimenBlock>
  );
}

function MenuSpecimen() {
  const [selectedH, setSelectedH] = useState("overview");
  const [selectedV, setSelectedV] = useState("compute-pods");
  const [collapsed, setCollapsed] = useState(false);

  const horizontalItems: MenuItem[] = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { key: "services", label: "Services", icon: <Server className="w-3.5 h-3.5" />, badge: "14" },
    { key: "pipelines", label: "Pipelines", icon: <FolderGit2 className="w-3.5 h-3.5" /> },
    { key: "settings", label: "Settings", icon: <Settings className="w-3.5 h-3.5" /> },
  ];

  const inlineItems: MenuItem[] = [
    { key: "dashboard", label: "Control Plane", icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    {
      key: "compute",
      label: "Compute Fleet",
      icon: <Cpu className="w-3.5 h-3.5" />,
      children: [
        { key: "compute-pods", label: "Active Workloads" },
        { key: "compute-nodes", label: "Cluster Nodes", badge: "8" },
      ],
    },
    {
      key: "iam",
      label: "Identity & IAM",
      icon: <Users className="w-3.5 h-3.5" />,
      children: [
        { key: "iam-roles", label: "Role Policies" },
        { key: "iam-keys", label: "API Tokens" },
      ],
    },
    { key: "div-1", label: "", type: "divider" },
    { key: "danger-zone", label: "Quarantine Mode", icon: <Shield className="w-3.5 h-3.5" />, danger: true },
  ];

  return (
    <SpecimenBlock
      id="menu"
      index="12"
      name="Menu"
      category="NAVIGATION"
      motionTag="0.5× accordion submenus · layout rail"
      description="Horizontal top bars and nested collapsible inline navigation menus with badge slots, group dividers, and danger actions."
      code={`<Menu mode="horizontal" selectedKey={key} onSelect={setKey} items={items} />
<Menu mode="inline" inlineCollapsed={collapsed} defaultOpenKeys={["compute"]} items={inlineItems} />`}
    >
      <div className="space-y-5">
        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-2">
          <Menu
            mode="horizontal"
            selectedKey={selectedH}
            onSelect={setSelectedH}
            items={horizontalItems}
          />
        </div>

        <div className="flex flex-wrap items-start gap-4">
          <div className="w-full sm:w-64 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-2">
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[var(--sam-border-subtle)]">
              <span className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
                INLINE SIDEBAR
              </span>
              <Button size="sm" variant="ghost" onClick={() => setCollapsed((c) => !c)}>
                {collapsed ? "Expand" : "Collapse"}
              </Button>
            </div>
            <Menu
              mode="inline"
              inlineCollapsed={collapsed}
              selectedKey={selectedV}
              defaultOpenKeys={["compute"]}
              onSelect={setSelectedV}
              items={inlineItems}
            />
          </div>

          <div className="flex-1 min-w-[200px] rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
            <div className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
              ACTIVE NAVIGATION STATE
            </div>
            <div className="mt-2 space-y-1 text-xs text-[var(--sam-text-secondary)]">
              <div>
                Horizontal Key: <strong className="text-[var(--sam-text-primary)]">{selectedH}</strong>
              </div>
              <div>
                Inline Key: <strong className="text-[var(--sam-accent-text)]">{selectedV}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function DropdownSpecimen() {
  const [lastAction, setLastAction] = useState("None");

  const items: DropdownMenuItem[] = [
    { type: "group", key: "g1", label: "DEPLOYMENT" },
    { key: "promote", label: "Promote to Production", icon: <Rocket className="w-3.5 h-3.5" />, shortcut: "⌘P" },
    { key: "copy-id", label: "Copy Manifest SHA", icon: <Copy className="w-3.5 h-3.5" />, shortcut: "⌘C" },
    { key: "logs", label: "Stream Live Logs", icon: <Terminal className="w-3.5 h-3.5" />, shortcut: "⌘L" },
    { type: "divider", key: "d1" },
    { key: "rollback", label: "Emergency Rollback", icon: <Trash2 className="w-3.5 h-3.5" />, danger: true },
  ];

  const handleAction = (key: string) => {
    setLastAction(key);
    message.info(`Triggered action: ${key}`);
  };

  return (
    <SpecimenBlock
      id="dropdown"
      index="13"
      name="Dropdown"
      category="NAVIGATION"
      motionTag="0.5× aperture reveal · keyboard shortcuts"
      description="Click or hover anchored action menus supporting group headers, shortcut hints, icons, dividers, and destructive actions."
      code={`<Dropdown trigger="click" menu={{ items, onClick: handleAction }}>
  <Button icon={<ChevronDown className="w-3.5 h-3.5" />} iconPosition="end">
    Release Actions
  </Button>
</Dropdown>`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Dropdown trigger="click" menu={{ items, onClick: handleAction }}>
            <Button variant="default" icon={<ChevronDown className="w-3.5 h-3.5" />} iconPosition="end">
              Click Menu
            </Button>
          </Dropdown>

          <Dropdown trigger="hover" placement="bottomRight" menu={{ items, onClick: handleAction }}>
            <Button variant="obsidian" icon={<ChevronDown className="w-3.5 h-3.5" />} iconPosition="end">
              Hover Menu
            </Button>
          </Dropdown>
        </div>

        <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
          LAST ACTION: <strong className="text-[var(--sam-accent-text)] uppercase">{lastAction}</strong>
        </span>
      </div>
    </SpecimenBlock>
  );
}

function BreadcrumbSpecimen() {
  return (
    <SpecimenBlock
      id="breadcrumb"
      index="14"
      name="Breadcrumb"
      category="NAVIGATION"
      motionTag="Default slash & Samaritan /// triple-slash"
      description="Hierarchical location breadcrumbs available in standard enterprise slash style or institutional /// triple-slash telemetry style."
      code={`<Breadcrumb items={[{ title: "Organization" }, { title: "Clusters" }, { title: "us-east-1" }]} />
<Breadcrumb variant="slash" items={[...]} />`}
    >
      <div className="space-y-4">
        <Breadcrumb
          items={[
            {
              title: "Control Plane",
              icon: <Layers className="w-3.5 h-3.5" />,
              onClick: () => message.info("Navigated to Control Plane"),
            },
            {
              title: "Production Clusters",
              onClick: () => message.info("Navigated to Production Clusters"),
            },
            { title: "inference-gateway-us-east" },
          ]}
        />
        <Divider className="!my-2" />
        <Breadcrumb
          variant="slash"
          items={[
            { title: "INFRA", onClick: () => message.info("Root: INFRA") },
            { title: "EU-WEST-1", onClick: () => message.info("Region: EU-WEST-1") },
            { title: "WORKLOAD-042" },
          ]}
        />
      </div>
    </SpecimenBlock>
  );
}

function StepsSpecimen() {
  const [current, setCurrent] = useState(1);
  const [hasError, setHasError] = useState(false);

  return (
    <SpecimenBlock
      id="steps"
      index="15"
      name="Steps"
      category="NAVIGATION"
      motionTag="0.5× animated progress beam"
      description="Interactive horizontal and vertical multi-stage workflow steppers with animated connector beams, error state overrides, and clickable step navigation."
      code={`<Steps
  current={current}
  onChange={setCurrent}
  items={[
    { title: "Configure", description: "Select regions & limits" },
    { title: "Validate", description: "Run security checks" },
    { title: "Deploy", description: "Progressive rollout" },
  ]}
/>`}
    >
      <div className="space-y-5">
        <Steps
          current={current}
          status={hasError ? "error" : "process"}
          onChange={setCurrent}
          items={[
            { title: "Blueprint", subTitle: "01", description: "Define cluster specs" },
            { title: "Pre-Flight", subTitle: "02", description: "Policy & quota audit" },
            { title: "Canary", subTitle: "03", description: "15% traffic validation" },
            { title: "Production", subTitle: "04", description: "Full global cutover" },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--sam-border-subtle)]">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              disabled={current <= 0}
              onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={current >= 3}
              onClick={() => setCurrent((c) => Math.min(3, c + 1))}
            >
              Next Stage
            </Button>
          </div>

          <Button
            size="sm"
            variant={hasError ? "primary" : "default"}
            danger={hasError}
            onClick={() => setHasError((e) => !e)}
          >
            {hasError ? "Clear Error State" : "Simulate Gate Failure"}
          </Button>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function PaginationSpecimen() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(20);

  return (
    <SpecimenBlock
      id="pagination"
      index="16"
      name="Pagination"
      category="NAVIGATION"
      motionTag="Tabular numerals · quick jump & size changer"
      description="High-density record navigator featuring tabular page numbering, page-size switcher, quick-jump input, and compact simple mode."
      code={`<Pagination
  current={page}
  pageSize={pageSize}
  total={240}
  showSizeChanger
  showQuickJumper
  showTotal={(total, [s, e]) => \`\${s}-\${e} of \${total} records\`}
  onChange={(p, s) => { setPage(p); setPageSize(s); }}
/>`}
    >
      <div className="space-y-5">
        <Pagination
          current={page}
          pageSize={pageSize}
          total={240}
          showSizeChanger
          showQuickJumper
          showTotal={(total, [start, end]) => (
            <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
              {start}–{end} OF {total} RECORDS
            </span>
          )}
          onChange={(p, s) => {
            setPage(p);
            setPageSize(s);
          }}
        />
        <Divider className="!my-2" />
        <Pagination simple current={page} pageSize={pageSize} total={240} onChange={(p) => setPage(p)} />
      </div>
    </SpecimenBlock>
  );
}

function AnchorSpecimen() {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <SpecimenBlock
      id="anchor"
      index="17"
      name="Anchor"
      category="NAVIGATION"
      motionTag="Scroll-spy crimson rail indicator"
      description="Section table-of-contents rail that tracks active scroll position inside any container or viewport and smoothly glides its crimson indicator."
      code={`<Anchor
  affix={false}
  getContainer={() => scrollContainerRef.current}
  items={[
    { key: "s1", href: "#anc-spec-1", title: "1. Network Ingress" },
    { key: "s2", href: "#anc-spec-2", title: "2. TLS Termination" },
    { key: "s3", href: "#anc-spec-3", title: "3. Rate Limiting" },
  ]}
/>`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] gap-4">
        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3">
          <Anchor
            affix={false}
            getContainer={() => boxRef.current}
            items={[
              { key: "s1", href: "#anc-spec-1", title: "1. Network Ingress" },
              { key: "s2", href: "#anc-spec-2", title: "2. TLS Termination" },
              { key: "s3", href: "#anc-spec-3", title: "3. Rate Limiting" },
              { key: "s4", href: "#anc-spec-4", title: "4. Audit Retention" },
            ]}
          />
        </div>

        <div
          ref={boxRef}
          className="h-52 overflow-y-auto rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-5 scroll-smooth"
        >
          {[
            ["anc-spec-1", "1. Network Ingress", "Edge proxies accept HTTP/3 and gRPC connections across 28 global PoPs with deterministic health checks."],
            ["anc-spec-2", "2. TLS Termination", "Mutual TLS 1.3 certificates rotate automatically every 24 hours via internal PKI issuers."],
            ["anc-spec-3", "3. Rate Limiting", "Token-bucket limiters enforce per-tenant burst thresholds within 2ms budget overhead."],
            ["anc-spec-4", "4. Audit Retention", "All policy mutations emit signed structured JSON records retained for 365 days."],
          ].map(([id, title, body]) => (
            <div
              key={id}
              id={id}
              className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-3.5"
            >
              <div className="sam-font-display text-xs font-semibold uppercase tracking-[0.08em] text-[var(--sam-text-primary)]">
                {title}
              </div>
              <p className="text-xs text-[var(--sam-text-secondary)] mt-1 leading-relaxed">
                {body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </SpecimenBlock>
  );
}

export function NavigationDemos({ visibleIds }: DemoSectionProps) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);
  return (
    <div className="space-y-6">
      {show("tabs") && <TabsSpecimen />}
      {show("menu") && <MenuSpecimen />}
      {show("dropdown") && <DropdownSpecimen />}
      {show("breadcrumb") && <BreadcrumbSpecimen />}
      {show("steps") && <StepsSpecimen />}
      {show("pagination") && <PaginationSpecimen />}
      {show("anchor") && <AnchorSpecimen />}
    </div>
  );
}
