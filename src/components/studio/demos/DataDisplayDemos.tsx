"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCode,
  Folder,
  GitBranch,
  Globe,
  HelpCircle,
  Info,
  KeyRound,
  Layers,
  LayoutGrid,
  List as ListIcon,
  Minus,
  Package,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  RotateCcw,
  Send,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Tag as TagIcon,
  Users,
  Zap,
} from "lucide-react";
import { SpecimenBlock } from "@/components/studio/CodeSnippet";
import {
  Avatar,
  AvatarGroup,
  Badge,
  BadgeRibbon,
  Button,
  Calendar,
  Card,
  CardGrid,
  CardMeta,
  Carousel,
  CheckableTag,
  Collapse,
  Descriptions,
  Empty,
  Image,
  Input,
  List,
  ListItem,
  ListItemMeta,
  Popover,
  QRCode,
  Segmented,
  Statistic,
  StatisticCountdown,
  Switch,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Tour,
  Tree,
  message,
  type CarouselRef,
  type CollapseItem,
  type DescriptionItem,
  type QRCodeStatus,
  type TableColumn,
  type TagColor,
  type TimelineItem,
  type TimelineMode,
  type TourStep,
  type TreeNode,
} from "@/design-system";

/* ==========================================================================
   DETERMINISTIC INLINE SVG ARCHITECTURE ARTWORK (OFFLINE-SAFE DATA URIS)
   ========================================================================== */

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

const EDGE_TOPOLOGY_SVG = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    <pattern id="g1" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#252e40" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="640" height="360" fill="#0d1118"/>
  <rect width="640" height="360" fill="url(#g1)"/>
  <rect x="24" y="20" width="592" height="36" rx="4" fill="#182030" stroke="#323d52"/>
  <polygon points="44,32 51,44 37,44" fill="#e5161b"/>
  <text x="64" y="42" fill="#f3f5f8" font-family="monospace" font-size="12" letter-spacing="2">MULTI-REGION EDGE TOPOLOGY // REV 4.2</text>
  <text x="520" y="42" fill="#34d399" font-family="monospace" font-size="11">99.995% SLA</text>
  <line x1="150" y1="184" x2="320" y2="128" stroke="#52617d" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="150" y1="184" x2="320" y2="246" stroke="#52617d" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="320" y1="128" x2="495" y2="184" stroke="#e5161b" stroke-width="2"/>
  <line x1="320" y1="246" x2="495" y2="184" stroke="#52617d" stroke-width="1.5"/>
  <rect x="64" y="148" width="144" height="72" rx="6" fill="#141923" stroke="#52617d" stroke-width="1.5"/>
  <text x="80" y="176" fill="#909db3" font-family="monospace" font-size="10">INGRESS GATEWAY</text>
  <text x="80" y="198" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold">ANYCAST DNS</text>
  <rect x="248" y="92" width="148" height="72" rx="6" fill="#1a2130" stroke="#e5161b" stroke-width="1.8"/>
  <text x="264" y="120" fill="#ff5459" font-family="monospace" font-size="10">PRIMARY · US-EAST-1</text>
  <text x="264" y="142" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold">12.4ms P95</text>
  <rect x="248" y="210" width="148" height="72" rx="6" fill="#141923" stroke="#52617d" stroke-width="1.5"/>
  <text x="264" y="238" fill="#909db3" font-family="monospace" font-size="10">FAILOVER · EU-CENTRAL</text>
  <text x="264" y="260" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold">24.8ms P95</text>
  <rect x="444" y="148" width="148" height="72" rx="6" fill="#141923" stroke="#34d399" stroke-width="1.5"/>
  <text x="460" y="176" fill="#34d399" font-family="monospace" font-size="10">LEDGER CLUSTER</text>
  <text x="460" y="198" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold">RAFT QUORUM</text>
  <text x="28" y="336" fill="#68748a" font-family="monospace" font-size="10">DIAGRAM 01 · ZERO-DOWNTIME ACTIVE/ACTIVE FAILOVER MESH</text>
</svg>
`);

const TELEMETRY_WAVE_SVG = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <rect width="640" height="360" fill="#10151f"/>
  <g stroke="#222b3d" stroke-width="1">
    <line x1="48" y1="80" x2="600" y2="80"/>
    <line x1="48" y1="140" x2="600" y2="140"/>
    <line x1="48" y1="200" x2="600" y2="200"/>
    <line x1="48" y1="260" x2="600" y2="260"/>
    <line x1="48" y1="300" x2="600" y2="300"/>
  </g>
  <text x="48" y="44" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold" letter-spacing="1.5">P99 LATENCY ENVELOPE // 24H WINDOW</text>
  <text x="480" y="44" fill="#ff5459" font-family="monospace" font-size="11">CANARY DEPLOY T+14H</text>
  <path d="M 48 242 C 110 236, 150 220, 200 228 C 250 235, 290 198, 340 162 C 390 126, 420 182, 470 170 C 520 158, 560 132, 600 124 L 600 300 L 48 300 Z" fill="#e5161b" fill-opacity="0.14"/>
  <path d="M 48 242 C 110 236, 150 220, 200 228 C 250 235, 290 198, 340 162 C 390 126, 420 182, 470 170 C 520 158, 560 132, 600 124" fill="none" stroke="#ff5459" stroke-width="2.5"/>
  <path d="M 48 268 C 120 264, 180 258, 250 260 C 320 262, 380 248, 450 250 C 520 252, 560 240, 600 236" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="340" y1="70" x2="340" y2="300" stroke="#e5161b" stroke-width="1.2" stroke-dasharray="3 3"/>
  <circle cx="340" cy="162" r="5" fill="#e5161b" stroke="#ffffff" stroke-width="1.5"/>
  <text x="48" y="332" fill="#909db3" font-family="monospace" font-size="10">RED: P99 INGRESS (MS)    GREEN: P50 BASELINE (MS)    THRESHOLD: 45MS</text>
</svg>
`);

const PIPELINE_BLUEPRINT_SVG = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <rect width="640" height="360" fill="#121722"/>
  <rect x="28" y="28" width="584" height="304" rx="8" fill="#171e2c" stroke="#323d52"/>
  <text x="52" y="64" fill="#f5f7fa" font-family="monospace" font-size="13" font-weight="bold" letter-spacing="1.5">SIGNED RELEASE PIPELINE // SLSA LEVEL 3</text>
  <g font-family="monospace">
    <rect x="52" y="104" width="112" height="128" rx="6" fill="#0d1118" stroke="#52617d"/>
    <text x="68" y="132" fill="#909db3" font-size="10">STAGE 01</text>
    <text x="68" y="156" fill="#f5f7fa" font-size="12" font-weight="bold">BUILD</text>
    <text x="68" y="184" fill="#34d399" font-size="10">SBOM OK</text>
    <text x="68" y="204" fill="#68748a" font-size="10">41s</text>

    <rect x="192" y="104" width="112" height="128" rx="6" fill="#0d1118" stroke="#52617d"/>
    <text x="208" y="132" fill="#909db3" font-size="10">STAGE 02</text>
    <text x="208" y="156" fill="#f5f7fa" font-size="12" font-weight="bold">VERIFY</text>
    <text x="208" y="184" fill="#34d399" font-size="10">0 CVES</text>
    <text x="208" y="204" fill="#68748a" font-size="10">1m 12s</text>

    <rect x="332" y="104" width="112" height="128" rx="6" fill="#0d1118" stroke="#e5161b" stroke-width="1.8"/>
    <text x="348" y="132" fill="#ff5459" font-size="10">STAGE 03</text>
    <text x="348" y="156" fill="#f5f7fa" font-size="12" font-weight="bold">CANARY</text>
    <text x="348" y="184" fill="#fbbf24" font-size="10">10% FLOW</text>
    <text x="348" y="204" fill="#68748a" font-size="10">ACTIVE</text>

    <rect x="472" y="104" width="112" height="128" rx="6" fill="#0d1118" stroke="#323d52" stroke-dasharray="4 4"/>
    <text x="488" y="132" fill="#68748a" font-size="10">STAGE 04</text>
    <text x="488" y="156" fill="#bcc6d8" font-size="12" font-weight="bold">GLOBAL</text>
    <text x="488" y="184" fill="#68748a" font-size="10">QUEUED</text>
    <text x="488" y="204" fill="#68748a" font-size="10">PENDING</text>
  </g>
  <path d="M 164 168 L 192 168 M 304 168 L 332 168 M 444 168 L 472 168" stroke="#ff5459" stroke-width="2"/>
  <rect x="52" y="264" width="532" height="36" rx="4" fill="#0d1118" stroke="#252e40"/>
  <text x="68" y="286" fill="#909db3" font-family="monospace" font-size="11">ATTESTATION: sha256:8f9c2a19d4e70b... · COSIGN VERIFIED</text>
</svg>
`);

const AVATAR_PORTRAIT_SVG = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80">
  <rect width="80" height="80" fill="#1a2130"/>
  <circle cx="40" cy="30" r="14" fill="#e5161b" fill-opacity="0.88"/>
  <path d="M 16 70 C 16 54, 64 54, 64 70" fill="#bcc6d8"/>
</svg>
`);

/* ==========================================================================
   36 // TABLE
   ========================================================================== */

type ServiceReleaseRow = {
  id: string;
  service: string;
  version: string;
  region: string;
  status: "Healthy" | "Canary" | "Degraded" | "Scheduled";
  latencyMs: number;
  requestsPerSec: number;
  owner: string;
  commitSha: string;
  changelog: string;
};

const SERVICE_RELEASES: ServiceReleaseRow[] = [
  {
    id: "rel-01",
    service: "payments-gateway",
    version: "v4.12.0",
    region: "us-east-1",
    status: "Healthy",
    latencyMs: 14,
    requestsPerSec: 18420,
    owner: "Elena Chen",
    commitSha: "9f4a21c",
    changelog: "Upgraded ISO-20022 settlement parser and tightened idempotency key TTL.",
  },
  {
    id: "rel-02",
    service: "auth-token-issuer",
    version: "v3.8.4",
    region: "eu-central-1",
    status: "Canary",
    latencyMs: 19,
    requestsPerSec: 24910,
    owner: "Priya Patel",
    commitSha: "3b8e04d",
    changelog: "Rolled out Ed25519 JWKS rotation to 10% of EU traffic with synthetic probes.",
  },
  {
    id: "rel-03",
    service: "billing-invoice-engine",
    version: "v2.19.1",
    region: "us-west-2",
    status: "Healthy",
    latencyMs: 31,
    requestsPerSec: 4280,
    owner: "David Kim",
    commitSha: "c17d90a",
    changelog: "Batched metered usage rollups for enterprise annual contracts.",
  },
  {
    id: "rel-04",
    service: "edge-rate-limiter",
    version: "v5.1.0",
    region: "ap-northeast-1",
    status: "Degraded",
    latencyMs: 68,
    requestsPerSec: 41200,
    owner: "Marcus Vance",
    commitSha: "7e21bb8",
    changelog: "Elevated Redis pipelining latency under burst traffic; failover pool warming.",
  },
  {
    id: "rel-05",
    service: "webhook-dispatcher",
    version: "v1.14.2",
    region: "eu-west-1",
    status: "Healthy",
    latencyMs: 22,
    requestsPerSec: 11650,
    owner: "Hannah Novak",
    commitSha: "6a09fe1",
    changelog: "Added exponential jitter backoff and DLQ replay endpoint.",
  },
  {
    id: "rel-06",
    service: "audit-ledger-writer",
    version: "v2.6.0",
    region: "us-east-1",
    status: "Scheduled",
    latencyMs: 17,
    requestsPerSec: 9300,
    owner: "Priya Patel",
    commitSha: "4d55c2e",
    changelog: "Pending dual-approval sign-off for S3 Object Lock retention upgrade.",
  },
  {
    id: "rel-07",
    service: "search-index-sync",
    version: "v3.3.2",
    region: "us-west-2",
    status: "Healthy",
    latencyMs: 27,
    requestsPerSec: 7850,
    owner: "Elena Chen",
    commitSha: "a82f11b",
    changelog: "Reduced incremental shard merge pause time by 38%.",
  },
];

const STATUS_TAG_COLOR: Record<ServiceReleaseRow["status"], TagColor> = {
  Healthy: "success",
  Canary: "crimson",
  Degraded: "warning",
  Scheduled: "info",
};

function TableSpecimen() {
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([
    "rel-01",
    "rel-02",
  ]);
  const [density, setDensity] = useState<"sm" | "md">("md");

  const columns = useMemo<TableColumn<ServiceReleaseRow>[]>(
    () => [
      {
        key: "service",
        title: "Service",
        dataIndex: "service",
        sortable: true,
        render: (_, row) => (
          <div className="flex flex-col">
            <span className="font-medium text-[var(--sam-text-primary)]">
              {row.service}
            </span>
            <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
              {row.version} · {row.commitSha}
            </span>
          </div>
        ),
      },
      {
        key: "region",
        title: "Region",
        dataIndex: "region",
        sortable: true,
        filters: [
          { text: "us-east-1", value: "us-east-1" },
          { text: "us-west-2", value: "us-west-2" },
          { text: "eu-central-1", value: "eu-central-1" },
          { text: "ap-northeast-1", value: "ap-northeast-1" },
        ],
        onFilter: (val, row) => row.region === val,
        render: (val) => (
          <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
            {String(val)}
          </span>
        ),
      },
      {
        key: "status",
        title: "Status",
        dataIndex: "status",
        filters: [
          { text: "Healthy", value: "Healthy" },
          { text: "Canary", value: "Canary" },
          { text: "Degraded", value: "Degraded" },
          { text: "Scheduled", value: "Scheduled" },
        ],
        onFilter: (val, row) => row.status === val,
        render: (_, row) => (
          <Tag color={STATUS_TAG_COLOR[row.status]} variant="filled">
            {row.status}
          </Tag>
        ),
      },
      {
        key: "latencyMs",
        title: "P95 Latency",
        dataIndex: "latencyMs",
        align: "right",
        sortable: true,
        render: (_, row) => (
          <span
            className={
              row.latencyMs > 50
                ? "sam-font-telemetry font-semibold text-[var(--sam-warning)]"
                : "sam-font-telemetry text-[var(--sam-text-primary)]"
            }
          >
            {row.latencyMs} ms
          </span>
        ),
      },
      {
        key: "requestsPerSec",
        title: "Throughput",
        dataIndex: "requestsPerSec",
        align: "right",
        sortable: true,
        render: (_, row) => (
          <span className="sam-font-telemetry text-[var(--sam-text-secondary)]">
            {row.requestsPerSec.toLocaleString("en-US")} rps
          </span>
        ),
      },
      {
        key: "owner",
        title: "Owner",
        dataIndex: "owner",
        sortable: true,
      },
    ],
    []
  );

  return (
    <SpecimenBlock
      id="table"
      index="36"
      name="Table"
      category="DATA DISPLAY"
      motionTag="sortable · expandable · selection"
      description="Enterprise data grid with built-in search filtering, multi-column sort & filter popovers, tri-state row selection, expandable release manifests, and pagination."
      code={`<Table
  columns={columns}
  dataSource={SERVICE_RELEASES}
  rowKey="id"
  searchable
  rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
  expandable={{ expandedRowRender: (row) => <p>{row.changelog}</p> }}
  pagination={{ pageSize: 5 }}
/>`}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Tag color="alloy" variant="bracket">
              {selectedRowKeys.length} SELECTED
            </Tag>
            {selectedRowKeys.length > 0 && (
              <Button
                size="sm"
                variant="default"
                icon={<RefreshCw className="w-3 h-3" />}
                onClick={() =>
                  message.success(
                    `Triggered health probe across ${selectedRowKeys.length} selected service(s).`
                  )
                }
              >
                Run Probe
              </Button>
            )}
          </div>
          <Segmented
            size="sm"
            value={density}
            onChange={(v) => setDensity(v as "sm" | "md")}
            options={[
              { label: "Compact", value: "sm" },
              { label: "Default", value: "md" },
            ]}
          />
        </div>

        <Table<ServiceReleaseRow>
          columns={columns}
          dataSource={SERVICE_RELEASES}
          rowKey="id"
          size={density}
          searchable
          searchPlaceholder="Filter services, versions, regions, or owners..."
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          expandable={{
            defaultExpandedRowKeys: ["rel-02"],
            expandedRowRender: (row) => (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-3.5 py-2.5">
                <div className="space-y-1">
                  <div className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                    Release Notes · Commit {row.commitSha}
                  </div>
                  <div className="text-xs text-[var(--sam-text-primary)]">
                    {row.changelog}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<ExternalLink className="w-3 h-3" />}
                  onClick={() =>
                    message.info(`Opened release diff for ${row.service}@${row.version}`)
                  }
                >
                  Inspect Diff
                </Button>
              </div>
            ),
          }}
          pagination={{ pageSize: 5 }}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   37 // CARD
   ========================================================================== */

function CardSpecimen() {
  const [loading, setLoading] = useState(false);

  return (
    <SpecimenBlock
      id="card"
      index="37"
      name="Card"
      category="DATA DISPLAY"
      motionTag="top hover beam · hatched skeleton"
      description="Institutional alloy-header containers with code stamps, hoverable crimson top beam, footer actions, CardMeta profiles, CardGrid cells, and hatched loading state."
      code={`<Card title="Billing Cluster" code="PROD-01" hoverable actions={[<button>Logs</button>, <button>Scale</button>]}>
  <CardMeta avatar={<Avatar>BC</Avatar>} title="US-East Primary" description="16 active nodes · 99.99% uptime" />
</Card>`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-end gap-2.5">
          <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
            Skeleton Loading
          </span>
          <Switch
            size="sm"
            checked={loading}
            onChange={setLoading}
            checkedChildren="ON"
            unCheckedChildren="OFF"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card
            title="API Gateway"
            code="US-EAST"
            hoverable
            loading={loading}
            extra={<Badge status="success" text="Live" />}
            actions={[
              <button
                key="metrics"
                type="button"
                onClick={() => message.info("Viewing API Gateway telemetry")}
                className="cursor-pointer inline-flex items-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Metrics</span>
              </button>,
              <button
                key="config"
                type="button"
                onClick={() => message.info("Opened routing config")}
                className="cursor-pointer inline-flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Configure</span>
              </button>,
            ]}
          >
            <CardMeta
              avatar={<Avatar icon={<Server className="w-4 h-4" />} status="online" />}
              title="Ingress Mesh v4.12"
              description="Terminates TLS 1.3 and enforces per-tenant token buckets across 18 edge POPs."
            />
          </Card>

          <Card
            title="Identity Provider"
            code="SOC2"
            hoverable
            loading={loading}
            headerTone="plain"
            extra={<Tag color="crimson" variant="outlined">OIDC</Tag>}
          >
            <CardMeta
              avatar={<Avatar icon={<ShieldCheck className="w-4 h-4" />} status="online" />}
              title="Enterprise SSO & SCIM"
              description="Federated SAML 2.0 & Okta directory sync with automated hardware key attestation."
            />
          </Card>

          <Card title="Regional Quotas" code="GRID" bodyClassName="p-0" loading={loading}>
            <div className="grid grid-cols-2">
              <CardGrid>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  vCPU Pool
                </div>
                <div className="mt-1 sam-font-telemetry text-base font-semibold text-[var(--sam-text-primary)]">
                  256 / 512
                </div>
              </CardGrid>
              <CardGrid>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Memory
                </div>
                <div className="mt-1 sam-font-telemetry text-base font-semibold text-[var(--sam-text-primary)]">
                  1.4 / 2 TB
                </div>
              </CardGrid>
              <CardGrid>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Storage
                </div>
                <div className="mt-1 sam-font-telemetry text-base font-semibold text-[var(--sam-text-primary)]">
                  18.2 TB
                </div>
              </CardGrid>
              <CardGrid>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Egress
                </div>
                <div className="mt-1 sam-font-telemetry text-base font-semibold text-[var(--sam-text-primary)]">
                  4.8 Gbps
                </div>
              </CardGrid>
            </div>
          </Card>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   38 // SEGMENTED
   ========================================================================== */

function SegmentedSpecimen() {
  const [timeframe, setTimeframe] = useState("24h");
  const [viewMode, setViewMode] = useState("grid");

  return (
    <SpecimenBlock
      id="segmented"
      index="38"
      name="Segmented"
      category="DATA DISPLAY"
      motionTag="layoutId shuttle · crimson rail"
      description="Shared-layout gliding segmented control with keyboard arrow navigation, icon support, small/medium/large densities, and full-width block alignment."
      code={`<Segmented
  value={timeframe}
  onChange={setTimeframe}
  options={["1h", "6h", "24h", "7d", "30d"]}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Segmented
            value={timeframe}
            onChange={setTimeframe}
            options={[
              { label: "1H", value: "1h" },
              { label: "6H", value: "6h" },
              { label: "24H", value: "24h" },
              { label: "7D", value: "7d" },
              { label: "30D", value: "30d" },
            ]}
          />

          <Segmented
            size="sm"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { label: "Grid", value: "grid", icon: <LayoutGrid /> },
              { label: "List", value: "list", icon: <ListIcon /> },
              { label: "Topology", value: "topology", icon: <Globe /> },
            ]}
          />
        </div>

        <Segmented
          block
          defaultValue="production"
          options={[
            { label: "Development", value: "dev" },
            { label: "Staging", value: "staging" },
            { label: "Production", value: "production" },
            { label: "Disaster Recovery (Locked)", value: "dr", disabled: true },
          ]}
        />

        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-3.5 py-2 flex items-center justify-between">
          <span className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
            Active Query Filter
          </span>
          <span className="sam-font-telemetry text-xs text-[var(--sam-text-primary)]">
            window={timeframe} · view={viewMode}
          </span>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   39 // STATISTIC
   ========================================================================== */

const KPI_SNAPSHOTS = [
  {
    label: "Q3 Snapshot",
    arr: 4820400,
    uptime: 99.98,
    p95: 18.4,
    deltaArr: "+14.2%",
    deltaP95: "-3.1ms",
  },
  {
    label: "Q4 Snapshot",
    arr: 5642900,
    uptime: 99.99,
    p95: 14.2,
    deltaArr: "+17.1%",
    deltaP95: "-4.2ms",
  },
] as const;

function StatisticSpecimen() {
  const [snapIdx, setSnapIdx] = useState(1);
  const [countdownSeed, setCountdownSeed] = useState(14_835);
  const snap = KPI_SNAPSHOTS[snapIdx];

  return (
    <SpecimenBlock
      id="statistic"
      index="39"
      name="Statistic"
      category="DATA DISPLAY"
      motionTag="cubic count-up · SSR countdown"
      description="Tabular-nums KPI figures with cubic ease-out count-up animation, semantic trend badges, and SSR-safe StatisticCountdown timers driven by deterministic durations."
      code={`<Statistic title="Annual Recurring Revenue" value={5642900} prefix="$" trend="up" trendValue="+17.1%" animate />
<StatisticCountdown title="Maintenance Window" value={14835} format="HH:mm:ss" />`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segmented
            size="sm"
            value={snapIdx}
            onChange={(v) => setSnapIdx(Number(v))}
            options={[
              { label: "Q3 Metrics", value: 0 },
              { label: "Q4 Metrics", value: 1 },
            ]}
          />
          <Button
            size="sm"
            variant="default"
            icon={<RotateCcw className="w-3 h-3" />}
            onClick={() => setCountdownSeed((prev) => (prev === 14_835 ? 3_625 : 14_835))}
          >
            Reset Countdown
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card size="sm">
            <Statistic
              title="Annual Recurring Revenue"
              value={snap.arr}
              prefix="$"
              trend="up"
              trendValue={snap.deltaArr}
              animate
            />
          </Card>

          <Card size="sm">
            <Statistic
              title="Global SLA Availability"
              value={snap.uptime}
              precision={2}
              suffix="%"
              trend="up"
              trendValue="Within Budget"
              animate
            />
          </Card>

          <Card size="sm">
            <Statistic
              title="Ingress P95 Latency"
              value={snap.p95}
              precision={1}
              suffix="ms"
              trend="down"
              trendValue={snap.deltaP95}
              animate
            />
          </Card>

          <Card size="sm">
            <StatisticCountdown
              key={countdownSeed}
              title="Next Key Rotation"
              value={countdownSeed}
              format="HH:mm:ss"
              prefix={<Clock className="w-4 h-4" />}
              suffix="UTC"
            />
          </Card>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   40 // DESCRIPTIONS
   ========================================================================== */

const CLUSTER_DETAILS: DescriptionItem[] = [
  { key: "cluster", label: "Cluster ID", children: <span className="sam-font-telemetry">prod-us-east-04</span> },
  { key: "k8s", label: "Runtime", children: "Kubernetes 1.31.2 (EKS)" },
  { key: "status", label: "Health", children: <Badge status="success" text="All 18 Nodes Ready" /> },
  { key: "owner", label: "Cost Center", children: "Core Platform · CC-4012" },
  { key: "tier", label: "Compliance", children: <Tag color="crimson" variant="outlined">SOC2 TYPE II</Tag> },
  { key: "updated", label: "Last Sync", children: <span className="sam-font-telemetry">2026-12-04 09:42 UTC</span> },
  {
    key: "notes",
    label: "Ingress Policy",
    span: 3,
    children:
      "mTLS strictly enforced via Envoy sidecars; automatic failover routes EU-resident traffic through Frankfurt vault.",
  },
];

function DescriptionsSpecimen() {
  const [bordered, setBordered] = useState(true);
  const [layout, setLayout] = useState<"horizontal" | "vertical">("horizontal");

  return (
    <SpecimenBlock
      id="descriptions"
      index="40"
      name="Descriptions"
      category="DATA DISPLAY"
      motionTag="alloy key-value grid · span packing"
      description="Structured bordered and borderless key-value specification sheets supporting horizontal or vertical cell layouts and multi-column span packing."
      code={`<Descriptions
  title="Cluster Specification"
  bordered={bordered}
  layout={layout}
  column={3}
  items={CLUSTER_DETAILS}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            size="sm"
            value={layout}
            onChange={(v) => setLayout(v as "horizontal" | "vertical")}
            options={[
              { label: "Horizontal", value: "horizontal" },
              { label: "Vertical", value: "vertical" },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Bordered
            </span>
            <Switch
              size="sm"
              checked={bordered}
              onChange={setBordered}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </div>

        <Descriptions
          title="Production Cluster Specification"
          extra={
            <Button
              size="sm"
              variant="ghost"
              icon={<Download className="w-3 h-3" />}
              onClick={() => message.success("Exported cluster specification JSON")}
            >
              Export JSON
            </Button>
          }
          bordered={bordered}
          layout={layout}
          column={3}
          items={CLUSTER_DETAILS}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   41 // COLLAPSE
   ========================================================================== */

const RUNBOOK_PANELS: CollapseItem[] = [
  {
    key: "failover",
    label: "01 // Regional Failover Procedure",
    extra: <Tag color="crimson" variant="outlined">P1 RUNBOOK</Tag>,
    children:
      "Drain ingress DNS weights in 25% increments over 180 seconds while monitoring error budgets in the standby cluster. Verify write-leader promotion completes before locking the primary database.",
  },
  {
    key: "certs",
    label: "02 // Automated TLS Certificate Rotation",
    extra: <Tag color="success">AUTOMATED</Tag>,
    children:
      "Short-lived 72-hour leaf certificates are issued by the internal ACME authority and hot-reloaded across Envoy proxies without dropping active HTTP/2 streams.",
  },
  {
    key: "billing",
    label: "03 // Metered Usage Backfill & Reconciliation",
    extra: <Tag color="info">FINOPS</Tag>,
    children:
      "Late-arriving telemetry batches up to 6 hours are reconciled against the immutable invoice ledger prior to daily settlement cutover at 00:00 UTC.",
  },
];

function CollapseSpecimen() {
  const [accordion, setAccordion] = useState(true);
  const [ghost, setGhost] = useState(false);

  return (
    <SpecimenBlock
      id="collapse"
      index="41"
      name="Collapse"
      category="DATA DISPLAY"
      motionTag="160ms height glide · crimson rail"
      description="Smooth collapsible accordion and multi-panel disclosure groups featuring active crimson left accent rails, spring-rotated chevrons, and bordered or ghost framing."
      code={`<Collapse
  accordion={accordion}
  ghost={ghost}
  defaultActiveKey={["failover"]}
  items={RUNBOOK_PANELS}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Accordion Mode
            </span>
            <Switch
              size="sm"
              checked={accordion}
              onChange={setAccordion}
              checkedChildren="ONE"
              unCheckedChildren="MULTI"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Ghost Surface
            </span>
            <Switch
              size="sm"
              checked={ghost}
              onChange={setGhost}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </div>

        <Collapse
          key={`${accordion}-${ghost}`}
          accordion={accordion}
          ghost={ghost}
          defaultActiveKey={["failover"]}
          items={RUNBOOK_PANELS}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   42 // TREE
   ========================================================================== */

const INFRA_TREE: TreeNode[] = [
  {
    key: "workspace-prod",
    title: "acme-cloud-production",
    icon: <Building2 className="w-3.5 h-3.5" />,
    children: [
      {
        key: "ns-edge",
        title: "edge-networking",
        icon: <Folder className="w-3.5 h-3.5" />,
        children: [
          {
            key: "res-waf",
            title: "waf-ruleset-strict.yaml",
            icon: <FileCode className="w-3.5 h-3.5" />,
          },
          {
            key: "res-ingress",
            title: "anycast-ingress.tf",
            icon: <FileCode className="w-3.5 h-3.5" />,
          },
        ],
      },
      {
        key: "ns-data",
        title: "data-platform",
        icon: <Database className="w-3.5 h-3.5" />,
        children: [
          {
            key: "res-postgres",
            title: "ledger-postgres-primary",
            icon: <Server className="w-3.5 h-3.5" />,
          },
          {
            key: "res-redis",
            title: "session-redis-cluster",
            icon: <Cpu className="w-3.5 h-3.5" />,
          },
          {
            key: "res-archive",
            title: "cold-archive-vault (Read-Only)",
            icon: <Shield className="w-3.5 h-3.5" />,
            disableCheckbox: true,
          },
        ],
      },
    ],
  },
];

function TreeSpecimen() {
  const [checkedKeys, setCheckedKeys] = useState<string[]>([
    "res-waf",
    "res-postgres",
  ]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["res-postgres"]);
  const [showLine, setShowLine] = useState(true);

  return (
    <SpecimenBlock
      id="tree"
      index="42"
      name="Tree"
      category="DATA DISPLAY"
      motionTag="guide hairlines · cascade check"
      description="Searchable, checkable hierarchical tree with parent-child indeterminate cascade, custom node icons, guide hairlines, and per-node checkbox guards."
      code={`<Tree
  treeData={INFRA_TREE}
  checkable
  searchable
  showLine={showLine}
  defaultExpandAll
  checkedKeys={checkedKeys}
  onCheck={(keys) => setCheckedKeys(keys)}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag color="crimson" variant="outlined">
              {checkedKeys.length} CHECKED
            </Tag>
            <Tag color="alloy" variant="bracket">
              SELECTED: {selectedKeys[0] ?? "NONE"}
            </Tag>
          </div>
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Guide Lines
            </span>
            <Switch
              size="sm"
              checked={showLine}
              onChange={setShowLine}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </div>

        <Tree
          treeData={INFRA_TREE}
          checkable
          searchable
          searchPlaceholder="Filter infrastructure resources..."
          showLine={showLine}
          defaultExpandAll
          checkedKeys={checkedKeys}
          selectedKeys={selectedKeys}
          onCheck={(keys) => setCheckedKeys(keys)}
          onSelect={(keys) => setSelectedKeys(keys)}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   43 // CALENDAR
   ========================================================================== */

const CALENDAR_EVENTS: Record<
  string,
  Array<{ label: string; color: TagColor }>
> = {
  "2026-12-04": [
    { label: "v4.12 Release", color: "crimson" },
    { label: "SOC2 Sync", color: "info" },
  ],
  "2026-12-09": [{ label: "KMS Rotation", color: "warning" }],
  "2026-12-15": [{ label: "Q4 Billing Close", color: "success" }],
  "2026-12-18": [{ label: "DR Failover Drill", color: "crimson" }],
  "2026-12-22": [{ label: "Holiday Freeze", color: "alloy" }],
};

function CalendarSpecimen() {
  const [selectedDate, setSelectedDate] = useState("2026-12-04");
  const dayEvents = CALENDAR_EVENTS[selectedDate] ?? [];

  return (
    <SpecimenBlock
      id="calendar"
      index="43"
      name="Calendar"
      category="DATA DISPLAY"
      motionTag="month/year switch · custom cells"
      description="Interactive monthly and yearly calendar with deterministic ISO dates, custom event badges via cellRender, and responsive full-grid or compact modes."
      code={`<Calendar
  value={selectedDate}
  onSelect={setSelectedDate}
  cellRender={(iso) => renderEvents(iso)}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
              Selected Schedule
            </span>
            <span className="sam-font-telemetry text-xs font-semibold text-[var(--sam-text-primary)]">
              {selectedDate}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {dayEvents.length > 0 ? (
              dayEvents.map((ev) => (
                <Tag key={ev.label} color={ev.color}>
                  {ev.label}
                </Tag>
              ))
            ) : (
              <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
                No scheduled maintenance
              </span>
            )}
          </div>
        </div>

        <Calendar
          value={selectedDate}
          onSelect={setSelectedDate}
          cellRender={(iso) => {
            const events = CALENDAR_EVENTS[iso];
            if (!events) return null;
            return (
              <div className="mt-1 flex flex-col gap-1">
                {events.map((ev) => (
                  <span
                    key={ev.label}
                    className="block truncate rounded-[2px] border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] px-1 py-0.5 sam-font-telemetry text-[9px] text-[var(--sam-accent-text)]"
                  >
                    {ev.label}
                  </span>
                ))}
              </div>
            );
          }}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   44 // TIMELINE
   ========================================================================== */

const AUDIT_EVENTS: TimelineItem[] = [
  {
    key: "ev-1",
    color: "success",
    label: "09:12 UTC",
    timestamp: "PIPELINE #4821",
    children: "Signed container image sha256:8f9c2a published to registry",
  },
  {
    key: "ev-2",
    color: "success",
    label: "09:18 UTC",
    timestamp: "APPROVAL GATE",
    children: "Dual sign-off recorded by Elena Chen and Priya Patel",
  },
  {
    key: "ev-3",
    color: "crimson",
    label: "09:24 UTC",
    timestamp: "CANARY SHIFT",
    children: "Routed 10% of eu-central-1 traffic to payments-gateway v4.12.0",
  },
  {
    key: "ev-4",
    color: "warning",
    label: "09:31 UTC",
    timestamp: "SYNTHETIC PROBE",
    children: "Brief p95 latency spike (+6ms) observed during connection pool warmup",
  },
];

function TimelineSpecimen() {
  const [mode, setMode] = useState<TimelineMode>("left");
  const [reverse, setReverse] = useState(false);

  return (
    <SpecimenBlock
      id="timeline"
      index="44"
      name="Timeline"
      category="DATA DISPLAY"
      motionTag="pending pulse · alternate rail"
      description="Chronological audit feed supporting left, alternate, and right rail alignments, semantic milestone nodes, reverse ordering, and a pulsing pending indicator."
      code={`<Timeline
  mode={mode}
  reverse={reverse}
  pending="Promoting canary to 50% global traffic..."
  items={AUDIT_EVENTS}
/>`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            size="sm"
            value={mode}
            onChange={(v) => setMode(v as TimelineMode)}
            options={[
              { label: "Left", value: "left" },
              { label: "Alternate", value: "alternate" },
              { label: "Right", value: "right" },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Reverse Order
            </span>
            <Switch
              size="sm"
              checked={reverse}
              onChange={setReverse}
              checkedChildren="NEW"
              unCheckedChildren="OLD"
            />
          </div>
        </div>

        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-5">
          <Timeline
            mode={mode}
            reverse={reverse}
            pending="Monitoring 15-minute canary soak window before global cutover..."
            items={AUDIT_EVENTS}
          />
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   45 // TAG
   ========================================================================== */

const INITIAL_CLOSABLE_TAGS = [
  "region:us-east-1",
  "tier:enterprise",
  "protocol:grpc",
  "compliance:soc2",
];

const TOPIC_FILTERS = ["Compute", "Networking", "Identity", "Billing", "Audit"];

function TagSpecimen() {
  const [activeTags, setActiveTags] = useState<string[]>(INITIAL_CLOSABLE_TAGS);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    "Compute",
    "Identity",
  ]);

  const toggleTopic = (topic: string, checked: boolean) => {
    setSelectedTopics((prev) =>
      checked ? [...prev, topic] : prev.filter((t) => t !== topic)
    );
  };

  return (
    <SpecimenBlock
      id="tag"
      index="45"
      name="Tag"
      category="DATA DISPLAY"
      motionTag="scale exit · CheckableTag spring"
      description="Semantic status pills across 7 color tokens and 4 architectural variants (filled, outlined, bracket, slash), animated closable tags, and toggleable CheckableTag filters."
      code={`<Tag color="crimson">Production</Tag>
<Tag color="success" variant="outlined">Verified</Tag>
<Tag color="alloy" variant="bracket">US-EAST-1</Tag>
<Tag color="crimson" variant="slash">CANARY</Tag>
<CheckableTag checked={active} onChange={setActive}>Identity</CheckableTag>`}
    >
      <div className="space-y-5">
        <div className="space-y-2.5">
          <div className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
            Semantic Colors &amp; Architectural Variants
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag color="default">Default</Tag>
            <Tag color="crimson" icon={<Zap />}>Crimson</Tag>
            <Tag color="success" icon={<CheckCircle2 />}>Healthy</Tag>
            <Tag color="warning">Degraded</Tag>
            <Tag color="error">Critical</Tag>
            <Tag color="info">Telemetry</Tag>
            <Tag color="alloy">Alloy</Tag>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag color="crimson" variant="outlined">Outlined</Tag>
            <Tag color="success" variant="outlined">Zero-Downtime</Tag>
            <Tag color="alloy" variant="bracket">K8S-1.31</Tag>
            <Tag color="crimson" variant="bracket">PROD-LOCK</Tag>
            <Tag color="crimson" variant="slash">CANARY</Tag>
            <Tag color="info" variant="slash">OBSERVABILITY</Tag>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[var(--sam-border-subtle)]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                Closable Query Labels
              </span>
              {activeTags.length < INITIAL_CLOSABLE_TAGS.length && (
                <button
                  type="button"
                  onClick={() => setActiveTags(INITIAL_CLOSABLE_TAGS)}
                  className="cursor-pointer sam-font-telemetry text-[10px] uppercase text-[var(--sam-accent-text)] hover:underline"
                >
                  Restore All
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 min-h-[28px]">
              {activeTags.map((t) => (
                <Tag
                  key={t}
                  color="alloy"
                  closable
                  onClose={() =>
                    setActiveTags((prev) => prev.filter((item) => item !== t))
                  }
                >
                  {t}
                </Tag>
              ))}
              {activeTags.length === 0 && (
                <span className="text-xs text-[var(--sam-text-tertiary)]">
                  All labels cleared — click Restore All.
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
              CheckableTag Topic Filters ({selectedTopics.length})
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {TOPIC_FILTERS.map((topic) => (
                <CheckableTag
                  key={topic}
                  icon={<TagIcon />}
                  checked={selectedTopics.includes(topic)}
                  onChange={(checked) => toggleTopic(topic, checked)}
                >
                  {topic}
                </CheckableTag>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   46 // BADGE
   ========================================================================== */

function BadgeSpecimen() {
  const [alertCount, setAlertCount] = useState(7);

  return (
    <SpecimenBlock
      id="badge"
      index="46"
      name="Badge"
      category="DATA DISPLAY"
      motionTag="spring count pop · pulse ring"
      description="Counter pills with overflow thresholds, pulsing processing status dots, standalone indicators, and folded corner BadgeRibbon banners."
      code={`<Badge count={alertCount} overflowCount={99}>
  <Button icon={<Bell />} shape="square" />
</Badge>
<Badge status="processing" text="Syncing Cluster" />
<BadgeRibbon text="ENTERPRISE">
  <Card title="Dedicated VPC">...</Card>
</BadgeRibbon>`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <Badge count={alertCount} showZero>
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)]">
                <Bell className="w-4 h-4" />
              </div>
            </Badge>

            <Badge count={128} overflowCount={99}>
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)]">
                <Activity className="w-4 h-4" />
              </div>
            </Badge>

            <Badge dot status="processing">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-control)] bg-[var(--sam-bg-control)] text-[var(--sam-text-primary)]">
                <Server className="w-4 h-4" />
              </div>
            </Badge>

            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                shape="square"
                aria-label="Decrement badge count"
                icon={<Minus className="w-3.5 h-3.5" />}
                onClick={() => setAlertCount((c) => Math.max(0, c - 1))}
              />
              <Button
                size="sm"
                shape="square"
                aria-label="Increment badge count"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setAlertCount((c) => c + 1)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Badge status="success" text="Operational" />
            <Badge status="processing" text="Deploying" />
            <Badge status="warning" text="Degraded" />
            <Badge status="error" text="Outage" />
            <Badge status="default" text="Idle" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BadgeRibbon text="RECOMMENDED">
            <Card title="Enterprise Dedicated" size="sm">
              <p className="text-xs text-[var(--sam-text-secondary)]">
                Single-tenant VPC peering, custom KMS keys, and 99.995% backed SLA.
              </p>
            </Card>
          </BadgeRibbon>

          <BadgeRibbon text="EU RESIDENCY" placement="start" color="var(--sam-success)">
            <Card title="Frankfurt Sovereign Vault" size="sm">
              <p className="text-xs text-[var(--sam-text-secondary)]">
                Zero cross-border replication with hardware-attested audit storage.
              </p>
            </Card>
          </BadgeRibbon>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   47 // AVATAR
   ========================================================================== */

function AvatarSpecimen() {
  return (
    <SpecimenBlock
      id="avatar"
      index="47"
      name="Avatar"
      category="DATA DISPLAY"
      motionTag="6px machined frame · overlap hover"
      description="Concentric 6px machined avatars supporting portrait images, automatic monogram extraction, icons, 4 presence status indicators, and overflow AvatarGroup stacks."
      code={`<Avatar status="online">Elena Chen</Avatar>
<AvatarGroup maxCount={4}>
  <Avatar status="online">Elena Chen</Avatar>
  <Avatar status="busy">Marcus Vance</Avatar>
  <Avatar status="away">Priya Patel</Avatar>
  <Avatar>David Kim</Avatar>
  <Avatar>Hannah Novak</Avatar>
</AvatarGroup>`}
    >
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar size="sm" status="online">
            Elena Chen
          </Avatar>
          <Avatar size="md" status="busy">
            Marcus Vance
          </Avatar>
          <Avatar size="lg" status="away" src={AVATAR_PORTRAIT_SVG} alt="Priya Patel" />
          <Avatar size="md" status="offline" icon={<Shield className="w-4 h-4" />} />
          <Avatar size="md" />
        </div>

        <div className="flex items-center gap-3 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-3.5 py-2">
          <span className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
            On-Call Rotation
          </span>
          <AvatarGroup maxCount={4} size="md">
            <Avatar status="online">Elena Chen</Avatar>
            <Avatar status="busy">Marcus Vance</Avatar>
            <Avatar status="online" src={AVATAR_PORTRAIT_SVG} alt="Priya Patel" />
            <Avatar status="away">David Kim</Avatar>
            <Avatar>Hannah Novak</Avatar>
            <Avatar>Liam Brooks</Avatar>
          </AvatarGroup>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   48 // LIST
   ========================================================================== */

type WebhookEndpoint = {
  id: string;
  name: string;
  url: string;
  events: string;
  successRate: string;
  active: boolean;
};

const WEBHOOK_ENDPOINTS: WebhookEndpoint[] = [
  {
    id: "wh-1",
    name: "Billing Invoice Settled",
    url: "https://erp.acme.io/hooks/invoices",
    events: "invoice.paid, invoice.voided",
    successRate: "99.98%",
    active: true,
  },
  {
    id: "wh-2",
    name: "Security SIEM Stream",
    url: "https://siem.acme.io/v2/ingest",
    events: "iam.key_rotated, sso.login_failed",
    successRate: "100.0%",
    active: true,
  },
  {
    id: "wh-3",
    name: "Release Slack Notifier",
    url: "https://hooks.slack.com/services/T04/B92",
    events: "deploy.promoted, deploy.rolled_back",
    successRate: "98.40%",
    active: false,
  },
];

function ListSpecimen() {
  const [asGrid, setAsGrid] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <SpecimenBlock
      id="list"
      index="48"
      name="List"
      category="DATA DISPLAY"
      motionTag="row / grid layout · hatched loading"
      description="Structured row and responsive grid lists with alloy headers, ListItemMeta blocks, inline action strips, and diagonal-hatched loading skeletons."
      code={`<List
  header="Configured Webhook Destinations"
  dataSource={WEBHOOK_ENDPOINTS}
  rowKey="id"
  grid={asGrid ? { column: 3, gutter: 12 } : undefined}
  renderItem={(item) => (
    <ListItem actions={[<Button size="sm" variant="text">Test</Button>]}>
      <ListItemMeta avatar={<Avatar>{item.name}</Avatar>} title={item.name} description={item.url} />
    </ListItem>
  )}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segmented
            size="sm"
            value={asGrid ? "grid" : "list"}
            onChange={(v) => setAsGrid(v === "grid")}
            options={[
              { label: "Row List", value: "list", icon: <ListIcon /> },
              { label: "Grid Cards", value: "grid", icon: <LayoutGrid /> },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Loading
            </span>
            <Switch
              size="sm"
              checked={loading}
              onChange={setLoading}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </div>

        <List<WebhookEndpoint>
          header="Configured Webhook Destinations"
          footer="All outbound webhook payloads are signed with HMAC-SHA256."
          dataSource={WEBHOOK_ENDPOINTS}
          rowKey="id"
          loading={loading}
          grid={asGrid ? { column: 3, gutter: 12 } : undefined}
          renderItem={(item) => (
            <ListItem
              actions={[
                <Button
                  key="ping"
                  size="sm"
                  variant="text"
                  onClick={() =>
                    message.success(`Sent test ping to ${item.name}`)
                  }
                >
                  Test Ping
                </Button>,
              ]}
            >
              <ListItemMeta
                avatar={
                  <Avatar
                    size="sm"
                    status={item.active ? "online" : "offline"}
                    icon={<Send className="w-3.5 h-3.5" />}
                  />
                }
                title={
                  <span className="inline-flex items-center gap-2">
                    <span>{item.name}</span>
                    <Tag color={item.active ? "success" : "default"}>
                      {item.successRate}
                    </Tag>
                  </span>
                }
                description={
                  <span className="sam-font-telemetry text-[11px]">
                    {item.url} · {item.events}
                  </span>
                }
              />
            </ListItem>
          )}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   49 // POPOVER
   ========================================================================== */

function PopoverSpecimen() {
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <SpecimenBlock
      id="popover"
      index="49"
      name="Popover"
      category="DATA DISPLAY"
      motionTag="aperture reveal · portal collision"
      description="Portal-anchored floating card with a 2px crimson top beam, alloy title strip, click or hover triggers, viewport clamping, and controlled open state."
      code={`<Popover
  trigger="click"
  placement="bottom"
  title="Cluster Health Summary"
  content={<div>18/18 nodes passing synthetic checks.</div>}
>
  <Button>Inspect Cluster</Button>
</Popover>`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Popover
          trigger="hover"
          placement="top"
          title="Rate Limit Policy"
          content="Tenant quota is currently set to 25,000 requests/min with a 5,000 burst allowance."
        >
          <Button variant="default" icon={<Info className="w-3.5 h-3.5" />}>
            Hover (Top)
          </Button>
        </Popover>

        <Popover
          trigger="click"
          placement="bottom"
          title="TLS Certificate Chain"
          content={
            <div className="space-y-1.5">
              <div className="sam-font-telemetry text-[11px] text-[var(--sam-text-primary)]">
                CN=*.payments.cloud.io
              </div>
              <div className="text-xs text-[var(--sam-text-secondary)]">
                Auto-renewal scheduled 14 days prior to expiry via ACME DNS-01.
              </div>
            </div>
          }
        >
          <Button variant="default" icon={<KeyRound className="w-3.5 h-3.5" />}>
            Click (Bottom)
          </Button>
        </Popover>

        <Popover
          trigger="click"
          placement="right"
          open={controlledOpen}
          onOpenChange={setControlledOpen}
          title="Quick Scale Action"
          content={
            <div className="space-y-3">
              <p className="text-xs text-[var(--sam-text-secondary)]">
                Add 2 warm standby replicas to us-east-1 immediately?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setControlledOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setControlledOpen(false);
                    message.success("Scaled us-east-1 pool by +2 replicas");
                  }}
                >
                  Confirm
                </Button>
              </div>
            </div>
          }
        >
          <Button variant="primary" icon={<Layers className="w-3.5 h-3.5" />}>
            Controlled Popover
          </Button>
        </Popover>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   50 // TOOLTIP
   ========================================================================== */

function TooltipSpecimen() {
  return (
    <SpecimenBlock
      id="tooltip"
      index="50"
      name="Tooltip"
      category="DATA DISPLAY"
      motionTag="90ms micro · inverse surface"
      description="Ultra-snappy inverse-polarity hover and keyboard focus tooltips with directional carets, configurable hover delay, and viewport boundary clamping."
      code={`<Tooltip title="Deployments lock automatically during freeze windows" placement="top">
  <Button variant="default">Top Tooltip</Button>
</Tooltip>`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip title="Top placement · 90ms default delay" placement="top">
          <Button variant="default">Top</Button>
        </Tooltip>
        <Tooltip title="Right placement · keyboard focusable" placement="right">
          <Button variant="default">Right</Button>
        </Tooltip>
        <Tooltip title="Bottom placement · inverse contrast" placement="bottom">
          <Button variant="default">Bottom</Button>
        </Tooltip>
        <Tooltip title="Left placement · viewport clamped" placement="left">
          <Button variant="default">Left</Button>
        </Tooltip>
        <Tooltip
          title="Zero-delay instant telemetry hint (⌘K)"
          placement="top"
          delayMs={0}
        >
          <Button
            variant="ghost"
            icon={<HelpCircle className="w-3.5 h-3.5" />}
          >
            Instant (0ms)
          </Button>
        </Tooltip>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   51 // CAROUSEL
   ========================================================================== */

const RELEASE_HIGHLIGHTS = [
  {
    code: "RELEASE 4.12",
    title: "Zero-Downtime Multi-Region Failover",
    summary:
      "Automated Anycast traffic shifting cuts over in under 4 seconds with zero dropped TLS handshakes.",
    metric: "3.4s Cutover",
  },
  {
    code: "OBSERVABILITY",
    title: "Sub-Millisecond Distributed Tracing",
    summary:
      "Continuous eBPF kernel sampling captures full RPC flamegraphs at under 0.8% CPU overhead.",
    metric: "0.8% Overhead",
  },
  {
    code: "SECURITY",
    title: "Hardware-Attested SBOM Signing",
    summary:
      "Every container digest is verified against SLSA Level 3 provenance before entering production clusters.",
    metric: "100% Signed",
  },
];

function CarouselSpecimen() {
  const carouselRef = useRef<CarouselRef | null>(null);
  const [autoplay, setAutoplay] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  return (
    <SpecimenBlock
      id="carousel"
      index="51"
      name="Carousel"
      category="DATA DISPLAY"
      motionTag="200ms directional · progress bar"
      description="Directional GPU slide deck with keyboard arrow support, imperative ref navigation, pause-on-hover autoplay, and linear crimson progress dots."
      code={`<Carousel ref={carouselRef} autoplay={autoplay} afterChange={setActiveSlide}>
  <div>Slide 1</div>
  <div>Slide 2</div>
</Carousel>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {RELEASE_HIGHLIGHTS.map((item, idx) => (
              <Button
                key={item.code}
                size="sm"
                variant={activeSlide === idx ? "primary" : "default"}
                onClick={() => carouselRef.current?.goTo(idx)}
              >
                0{idx + 1}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Autoplay
            </span>
            <Switch
              size="sm"
              checked={autoplay}
              onChange={setAutoplay}
              checkedChildren="ON"
              unCheckedChildren="OFF"
            />
          </div>
        </div>

        <Carousel
          ref={carouselRef}
          autoplay={autoplay}
          autoplaySpeed={3500}
          afterChange={setActiveSlide}
        >
          {RELEASE_HIGHLIGHTS.map((slide) => (
            <div
              key={slide.code}
              className="px-12 py-8 bg-[var(--sam-bg-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2 max-w-xl">
                <Tag color="crimson" variant="bracket">
                  {slide.code}
                </Tag>
                <h4 className="sam-font-display text-lg font-semibold uppercase tracking-[0.06em] text-[var(--sam-text-primary)]">
                  {slide.title}
                </h4>
                <p className="text-xs sm:text-[13px] text-[var(--sam-text-secondary)] leading-relaxed">
                  {slide.summary}
                </p>
              </div>
              <div className="shrink-0 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border-strong)] bg-[var(--sam-bg-surface)] px-4 py-3 text-right">
                <div className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                  Benchmark
                </div>
                <div className="mt-1 sam-font-telemetry text-lg font-semibold text-[var(--sam-accent-text)]">
                  {slide.metric}
                </div>
              </div>
            </div>
          ))}
        </Carousel>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   52 // IMAGE
   ========================================================================== */

function ImageSpecimen() {
  return (
    <SpecimenBlock
      id="image"
      index="52"
      name="Image"
      category="DATA DISPLAY"
      motionTag="portal lightbox · zoom & 90° rotate"
      description="Interactive image frame with click-to-preview fullscreen lightbox supporting 0.5×–3× zoom, 90° clockwise/counter-clockwise rotation, keyboard shortcuts, and fallback UI."
      code={`<Image
  src={EDGE_TOPOLOGY_SVG}
  alt="Multi-Region Edge Topology Diagram"
  width="100%"
  height={180}
  preview
/>`}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Image
            src={EDGE_TOPOLOGY_SVG}
            alt="Multi-Region Edge Topology"
            width="100%"
            height={176}
            objectFit="contain"
            className="bg-[#0b0f18]"
            preview
          />
          <div className="sam-font-telemetry text-[11px] text-[var(--sam-text-secondary)]">
            Click to inspect · Edge Topology Blueprint
          </div>
        </div>

        <div className="space-y-2">
          <Image
            src={TELEMETRY_WAVE_SVG}
            alt="P99 Latency Telemetry Envelope"
            width="100%"
            height={176}
            objectFit="contain"
            className="bg-[#0b0f18]"
            preview
          />
          <div className="sam-font-telemetry text-[11px] text-[var(--sam-text-secondary)]">
            Click to inspect · P99 Latency Envelope
          </div>
        </div>

        <div className="space-y-2">
          <Image
            src={PIPELINE_BLUEPRINT_SVG}
            alt="Signed Release Pipeline Architecture"
            width="100%"
            height={176}
            objectFit="contain"
            className="bg-[#0b0f18]"
            preview
          />
          <div className="sam-font-telemetry text-[11px] text-[var(--sam-text-secondary)]">
            Click to inspect · SLSA Level 3 Pipeline
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   53 // QR CODE
   ========================================================================== */

function QRCodeSpecimen() {
  const [uri, setUri] = useState(
    "otpauth://totp/AcmeCloud:sre@acme.io?issuer=AcmeCloud"
  );
  const [status, setStatus] = useState<QRCodeStatus>("active");
  const [showEmblem, setShowEmblem] = useState(true);

  return (
    <SpecimenBlock
      id="qr-code"
      index="53"
      name="QRCode"
      category="DATA DISPLAY"
      motionTag="deterministic FNV-1a · status overlay"
      description="SSR-safe deterministic SVG QR matrix generator with central emblem toggle and animated status overlays for active, loading, expired (refreshable), and scanned states."
      code={`<QRCode
  value={uri}
  size={168}
  status={status}
  showEmblem={showEmblem}
  onRefresh={() => setStatus("active")}
/>`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex justify-center">
          <QRCode
            value={uri}
            size={168}
            status={status}
            showEmblem={showEmblem}
            onRefresh={() => {
              setStatus("loading");
              window.setTimeout(() => {
                setStatus("active");
                message.success("Issued fresh MFA enrollment QR token");
              }, 550);
            }}
          />
        </div>

        <div className="md:col-span-8 space-y-4">
          <div>
            <div className="mb-1.5 sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
              Encoded Provisioning URI
            </div>
            <Input
              value={uri}
              onChange={(e) => setUri(e.target.value)}
              allowClear
              placeholder="Enter URL or otpauth:// payload..."
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <Segmented
              size="sm"
              value={status}
              onChange={(v) => setStatus(v as QRCodeStatus)}
              options={[
                { label: "Active", value: "active" },
                { label: "Loading", value: "loading" },
                { label: "Expired", value: "expired" },
                { label: "Scanned", value: "scanned" },
              ]}
            />

            <div className="flex items-center gap-2">
              <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
                Center Emblem
              </span>
              <Switch
                size="sm"
                checked={showEmblem}
                onChange={setShowEmblem}
                checkedChildren="ON"
                unCheckedChildren="OFF"
              />
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   54 // EMPTY
   ========================================================================== */

function EmptySpecimen() {
  return (
    <SpecimenBlock
      id="empty"
      index="54"
      name="Empty"
      category="DATA DISPLAY"
      motionTag="hatched frame · reticle emblem"
      description="Diagonal-hatched empty state frame with default or simple geometric reticle illustrations, crisp telemetry messaging, and primary/secondary CTA slots."
      code={`<Empty description="No active incident postmortems in this workspace">
  <Button variant="primary">Create Incident Template</Button>
</Empty>`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Empty description="No active deployment freezes scheduled">
          <Button
            size="sm"
            variant="primary"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => message.info("Opened freeze window scheduler")}
          >
            Schedule Freeze
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={() => message.info("Loaded documentation")}
          >
            View Policy
          </Button>
        </Empty>

        <div className="flex flex-col justify-between gap-3 rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
          <Empty
            image="simple"
            bordered={false}
            description="No matching audit events for filter"
          >
            <Button
              size="sm"
              variant="ghost"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => message.info("Filters cleared")}
            >
              Clear Filters
            </Button>
          </Empty>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   55 // TOUR
   ========================================================================== */

function TourSpecimen() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  const controlsRef = useRef<HTMLDivElement | null>(null);
  const quotaRef = useRef<HTMLDivElement | null>(null);
  const publishRef = useRef<HTMLDivElement | null>(null);

  const steps = useMemo<TourStep[]>(
    () => [
      {
        key: "controls",
        target: () => controlsRef.current,
        title: "01 // Release Channel Selector",
        description:
          "Switch between Staging, Canary, and Global Production channels to preview traffic routing policies before applying changes.",
        placement: "bottom",
      },
      {
        key: "quota",
        target: () => quotaRef.current,
        title: "02 // Live Capacity Guardrail",
        description:
          "Real-time cluster headroom verifies your target region can absorb traffic shifts without triggering autoscaler throttling.",
        placement: "top",
      },
      {
        key: "publish",
        target: () => publishRef.current,
        title: "03 // Dual-Signed Release Promotion",
        description:
          "Promote verified artifacts with automatic rollback armed. Press Esc or click Finish to conclude this guided walkthrough.",
        placement: "left",
        nextButtonText: "Complete Tour",
      },
    ],
    []
  );

  return (
    <SpecimenBlock
      id="tour"
      index="55"
      name="Tour"
      category="DATA DISPLAY"
      motionTag="live DOM spotlight · SVG cutout"
      description="Live DOM-measuring onboarding walkthrough using an SVG mask cutout, automatic scroll-into-view, keyboard navigation, and spring-tracked spotlight coordinates."
      code={`<Button variant="primary" onClick={() => setOpen(true)}>Start Interactive Tour</Button>
<Tour
  open={open}
  current={current}
  onChange={setCurrent}
  onClose={() => setOpen(false)}
  onFinish={() => message.success("Walkthrough complete")}
  steps={steps}
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--sam-text-secondary)]">
            <Compass className="w-4 h-4 text-[var(--sam-accent-text)]" />
            <span>
              Click the launch button to highlight the 3 live controls below with an interactive spotlight.
            </span>
          </div>
          <Button
            variant="primary"
            icon={<Play className="w-3.5 h-3.5" />}
            onClick={() => {
              setCurrent(0);
              setOpen(true);
            }}
          >
            Start Interactive Tour
          </Button>
        </div>

        {/* Concrete Walkthrough Sandbox */}
        <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              ref={controlsRef}
              className="flex flex-wrap items-center gap-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-3 py-2"
            >
              <GitBranch className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
              <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-primary)]">
                Channel:
              </span>
              <Tag color="crimson">Canary 10%</Tag>
              <Tag color="alloy" variant="outlined">
                payments-gateway v4.12
              </Tag>
            </div>

            <div ref={publishRef} className="inline-flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                icon={<Package className="w-3.5 h-3.5" />}
                onClick={() => message.info("Manifest verified with 0 drifts")}
              >
                Dry Run
              </Button>
              <Button
                size="sm"
                variant="obsidian"
                icon={<Rocket className="w-3.5 h-3.5" />}
                onClick={() =>
                  message.success("Release promotion queued for approval")
                }
              >
                Promote Release
              </Button>
            </div>
          </div>

          <div
            ref={quotaRef}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-3.5"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[var(--sam-accent-text)] shrink-0" />
              <div>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Error Budget Remaining
                </div>
                <div className="sam-font-telemetry text-sm font-semibold text-[var(--sam-success)]">
                  98.4%
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[var(--sam-text-secondary)] shrink-0" />
              <div>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Approvals Collected
                </div>
                <div className="sam-font-telemetry text-sm font-semibold text-[var(--sam-text-primary)]">
                  2 / 2 Verified
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Server className="w-4 h-4 text-[var(--sam-text-secondary)] shrink-0" />
              <div>
                <div className="sam-font-display text-[10px] uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                  Standby Headroom
                </div>
                <div className="sam-font-telemetry text-sm font-semibold text-[var(--sam-text-primary)]">
                  +42% Capacity
                </div>
              </div>
            </div>
          </div>
        </div>

        <Tour
          open={open}
          current={current}
          onChange={setCurrent}
          onClose={() => setOpen(false)}
          onFinish={() => {
            setOpen(false);
            message.success("Interactive Tour completed");
          }}
          steps={steps}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   EXPORTED SECTION COMPONENT
   ========================================================================== */

export function DataDisplayDemos({ visibleIds }: { visibleIds?: Set<string> }) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);

  return (
    <div className="space-y-6">
      {show("table") && <TableSpecimen />}
      {show("card") && <CardSpecimen />}
      {show("segmented") && <SegmentedSpecimen />}
      {show("statistic") && <StatisticSpecimen />}
      {show("descriptions") && <DescriptionsSpecimen />}
      {show("collapse") && <CollapseSpecimen />}
      {show("tree") && <TreeSpecimen />}
      {show("calendar") && <CalendarSpecimen />}
      {show("timeline") && <TimelineSpecimen />}
      {show("tag") && <TagSpecimen />}
      {show("badge") && <BadgeSpecimen />}
      {show("avatar") && <AvatarSpecimen />}
      {show("list") && <ListSpecimen />}
      {show("popover") && <PopoverSpecimen />}
      {show("tooltip") && <TooltipSpecimen />}
      {show("carousel") && <CarouselSpecimen />}
      {show("image") && <ImageSpecimen />}
      {show("qr-code") && <QRCodeSpecimen />}
      {show("empty") && <EmptySpecimen />}
      {show("tour") && <TourSpecimen />}
    </div>
  );
}
