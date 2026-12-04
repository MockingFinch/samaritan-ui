"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Cloud,
  Compass,
  Cpu,
  FileCheck2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Plus,
  RefreshCw,
  Rocket,
  Server,
  Shield,
  Sliders,
  Trash2,
} from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import {
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Cascader,
  CheckboxGroup,
  ColorPicker,
  Content,
  DatePicker,
  Descriptions,
  Drawer,
  Footer,
  Form,
  FormItem,
  Header,
  Input,
  InputNumber,
  Layout,
  Menu,
  Modal,
  Popconfirm,
  Progress,
  QRCode,
  RadioGroup,
  RangePicker,
  Result,
  Segmented,
  Select,
  Sider,
  Slider,
  Statistic,
  Steps,
  Switch,
  Table,
  Tag,
  TimePicker,
  Timeline,
  Tour,
  Transfer,
  Tree,
  Upload,
  Watermark,
  message,
  notification,
  useForm,
  type CascaderOption,
  type MenuItem,
  type QRCodeStatus,
  type TableColumn,
  type TimelineItem,
  type TourStep,
  type TransferItem,
  type TreeNode,
  type UploadFile,
} from "@/design-system";

type TemplateId = "console" | "wizard" | "governance";

/* ============================================================================
 * TEMPLATE 01 // CLOUD OPERATIONS CONSOLE
 * ============================================================================ */

interface ServiceRecord extends Record<string, unknown> {
  id: string;
  name: string;
  region: string;
  tier: "Mission Critical" | "Standard" | "Batch";
  replicas: number;
  latencyMs: number;
  uptime: string;
  status: "healthy" | "canary" | "degraded";
  owner: string;
  commit: string;
}

const INITIAL_SERVICES: ServiceRecord[] = [
  {
    id: "svc-01",
    name: "api-gateway-prod",
    region: "us-east-1",
    tier: "Mission Critical",
    replicas: 24,
    latencyMs: 14,
    uptime: "99.99%",
    status: "healthy",
    owner: "Elena Vance",
    commit: "a91f4c2",
  },
  {
    id: "svc-02",
    name: "billing-ledger-eu",
    region: "eu-central-1",
    tier: "Mission Critical",
    replicas: 12,
    latencyMs: 22,
    uptime: "99.98%",
    status: "healthy",
    owner: "Marcus Reid",
    commit: "8d02e19",
  },
  {
    id: "svc-03",
    name: "auth-token-broker",
    region: "us-east-1",
    tier: "Mission Critical",
    replicas: 18,
    latencyMs: 9,
    uptime: "99.99%",
    status: "canary",
    owner: "Sora Takahashi",
    commit: "3c7b901",
  },
  {
    id: "svc-04",
    name: "realtime-ingest-us",
    region: "us-west-2",
    tier: "Standard",
    replicas: 16,
    latencyMs: 31,
    uptime: "99.94%",
    status: "healthy",
    owner: "Devon Brooks",
    commit: "5e40ab8",
  },
  {
    id: "svc-05",
    name: "search-indexer-ap",
    region: "ap-northeast-1",
    tier: "Standard",
    replicas: 8,
    latencyMs: 68,
    uptime: "99.81%",
    status: "degraded",
    owner: "Priya Nair",
    commit: "1b22f07",
  },
  {
    id: "svc-06",
    name: "webhook-dispatcher",
    region: "eu-central-1",
    tier: "Standard",
    replicas: 10,
    latencyMs: 19,
    uptime: "99.96%",
    status: "healthy",
    owner: "Elena Vance",
    commit: "7f89d3e",
  },
  {
    id: "svc-07",
    name: "ml-feature-store",
    region: "us-west-2",
    tier: "Batch",
    replicas: 6,
    latencyMs: 41,
    uptime: "99.92%",
    status: "canary",
    owner: "Marcus Reid",
    commit: "c4091aa",
  },
];

function CloudOperationsConsole() {
  const [collapsed, setCollapsed] = useState(false);
  const [navKey, setNavKey] = useState("workloads");
  const [services, setServices] = useState<ServiceRecord[]>(INITIAL_SERVICES);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [editing, setEditing] = useState<ServiceRecord | null>(null);
  const [editReplicas, setEditReplicas] = useState<number>(12);
  const [editTier, setEditTier] = useState<ServiceRecord["tier"]>("Standard");

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRegion, setNewRegion] = useState("us-east-1");
  const [newReplicas, setNewReplicas] = useState<number>(8);

  const menuItems: MenuItem[] = [
    { key: "overview", label: "Overview", icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    {
      key: "workloads",
      label: "Workloads",
      icon: <Server className="w-3.5 h-3.5" />,
      badge: String(services.length),
    },
    { key: "routing", label: "Edge Routing", icon: <Cloud className="w-3.5 h-3.5" /> },
    { key: "security", label: "Zero-Trust IAM", icon: <Shield className="w-3.5 h-3.5" /> },
  ];

  const totalReplicas = useMemo(
    () => services.reduce((sum, s) => sum + s.replicas, 0),
    [services]
  );
  const avgLatency = useMemo(
    () =>
      services.length
        ? Math.round(
            services.reduce((sum, s) => sum + s.latencyMs, 0) / services.length
          )
        : 0,
    [services]
  );
  const healthyCount = useMemo(
    () => services.filter((s) => s.status === "healthy").length,
    [services]
  );

  const openEditor = (record: ServiceRecord) => {
    setEditing(record);
    setEditReplicas(record.replicas);
    setEditTier(record.tier);
  };

  const saveEdit = () => {
    if (!editing) return;
    setServices((prev) =>
      prev.map((s) =>
        s.id === editing.id
          ? { ...s, replicas: editReplicas, tier: editTier }
          : s
      )
    );
    notification.success({
      title: "Service Policy Updated",
      code: editing.id.toUpperCase(),
      description: `${editing.name} scaled to ${editReplicas} replicas (${editTier}).`,
    });
    setEditing(null);
  };

  const handleBulkDrain = () => {
    setServices((prev) => prev.filter((s) => !selectedKeys.includes(s.id)));
    message.success(`Drained ${selectedKeys.length} selected service(s)`);
    setSelectedKeys([]);
  };

  const handleCreateService = () => {
    const clean = newName.trim();
    if (!clean) {
      message.warning("Enter a service identifier before deploying");
      return;
    }
    const created: ServiceRecord = {
      id: `svc-${services.length + 11}`,
      name: clean,
      region: newRegion,
      tier: "Standard",
      replicas: newReplicas,
      latencyMs: 18,
      uptime: "100.0%",
      status: "canary",
      owner: "Platform Ops",
      commit: "9e2b7d4",
    };
    setServices((prev) => [created, ...prev]);
    setCreateOpen(false);
    setNewName("");
    notification.success({
      title: "New Service Deployed",
      code: "REL-NEW",
      description: `${created.name} launched in ${created.region} with ${created.replicas} canary replicas.`,
    });
  };

  const columns: TableColumn<ServiceRecord>[] = [
    {
      key: "name",
      title: "Service",
      dataIndex: "name",
      sortable: true,
      render: (_val, record) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-[var(--sam-text-primary)]">
            {record.name}
          </span>
          <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
            {record.commit}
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
      onFilter: (v, r) => r.region === v,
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
      sortable: true,
      render: (_v, record) => {
        const color =
          record.status === "healthy"
            ? "success"
            : record.status === "canary"
              ? "info"
              : "error";
        return <Tag color={color}>{record.status.toUpperCase()}</Tag>;
      },
    },
    {
      key: "replicas",
      title: "Replicas",
      dataIndex: "replicas",
      align: "right",
      sortable: true,
      render: (val) => (
        <span className="sam-font-telemetry font-medium">{String(val)}</span>
      ),
    },
    {
      key: "latencyMs",
      title: "P99",
      dataIndex: "latencyMs",
      align: "right",
      sortable: true,
      render: (val) => (
        <span className="sam-font-telemetry text-xs">{String(val)}ms</span>
      ),
    },
    {
      key: "actions",
      title: "Control",
      align: "right",
      render: (_v, record) => (
        <Button
          size="sm"
          variant="default"
          onClick={(e) => {
            e.stopPropagation();
            openEditor(record);
          }}
        >
          Configure
        </Button>
      ),
    },
  ];

  return (
    <div className="overflow-hidden rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] shadow-[var(--sam-shadow-sm)]">
      <Layout hasSider className="min-h-[640px]">
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={216}
          collapsedWidth={62}
        >
          <div className="p-3 border-b border-[var(--sam-border-subtle)] flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[var(--sam-accent-text)] shrink-0" />
            {!collapsed && (
              <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.12em] truncate">
                Aegis Cloud Ops
              </span>
            )}
          </div>
          <div className="p-2">
            <Menu
              mode="inline"
              inlineCollapsed={collapsed}
              selectedKey={navKey}
              onSelect={setNavKey}
              items={menuItems}
            />
          </div>
        </Sider>

        <Layout>
          <Header className="h-13 px-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
            <Breadcrumb
              variant="slash"
              items={[
                { title: "ORG" },
                { title: "PRODUCTION" },
                { title: navKey.toUpperCase() },
              ]}
            />
            <div className="flex items-center gap-2.5">
              <AvatarGroup maxCount={3} size="sm">
                <Avatar status="online">EV</Avatar>
                <Avatar status="online">MR</Avatar>
                <Avatar status="busy">ST</Avatar>
                <Avatar>DB</Avatar>
              </AvatarGroup>
              <Button
                size="sm"
                variant="primary"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => setCreateOpen(true)}
              >
                Deploy Service
              </Button>
            </div>
          </Header>

          <Content className="p-4 sm:p-5 bg-[var(--sam-bg-canvas)] space-y-5">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
              <Card size="sm" headerTone="plain">
                <Statistic
                  title="Active Replicas"
                  value={totalReplicas}
                  trend="up"
                  trendValue="+6 pods"
                />
              </Card>
              <Card size="sm" headerTone="plain">
                <Statistic
                  title="Fleet P99 Latency"
                  value={avgLatency}
                  suffix="ms"
                  trend="down"
                  trendValue="-4.2ms"
                />
              </Card>
              <Card size="sm" headerTone="plain">
                <Statistic
                  title="Healthy Services"
                  value={`${healthyCount}/${services.length}`}
                  trend="flat"
                  trendValue="SLA 99.95%"
                />
              </Card>
              <Card size="sm" headerTone="plain">
                <div className="space-y-2">
                  <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    ERROR BUDGET REMAINING
                  </div>
                  <Progress percent={94} status="success" size="sm" />
                </div>
              </Card>
            </div>

            {/* Contextual Bulk Toolbar */}
            {selectedKeys.length > 0 && (
              <Alert
                type="info"
                showIcon
                message={`${selectedKeys.length} service(s) selected for batch operation`}
                action={
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      icon={<RefreshCw className="w-3 h-3" />}
                      onClick={() => {
                        message.success(`Rolling restart queued for ${selectedKeys.length} service(s)`);
                        setSelectedKeys([]);
                      }}
                    >
                      Rolling Restart
                    </Button>
                    <Popconfirm
                      title={`Drain ${selectedKeys.length} selected service(s)?`}
                      description="Active traffic will shift to failover pools immediately."
                      okText="Drain Now"
                      okDanger
                      onConfirm={handleBulkDrain}
                    >
                      <Button size="sm" danger icon={<Trash2 className="w-3 h-3" />}>
                        Drain
                      </Button>
                    </Popconfirm>
                  </div>
                }
              />
            )}

            {/* Interactive Enterprise Table */}
            <Table<ServiceRecord>
              dataSource={services}
              columns={columns}
              rowKey="id"
              searchable
              searchPlaceholder="Search services, regions, owners..."
              pagination={{ pageSize: 5 }}
              rowSelection={{
                selectedRowKeys: selectedKeys,
                onChange: setSelectedKeys,
              }}
              expandable={{
                expandedRowRender: (record) => (
                  <Descriptions
                    bordered
                    size="sm"
                    column={3}
                    items={[
                      { label: "Service Tier", children: record.tier },
                      { label: "Lead Owner", children: record.owner },
                      { label: "30d Uptime", children: record.uptime },
                      { label: "Commit SHA", children: record.commit },
                      { label: "Primary Region", children: record.region },
                      { label: "Health Probe", children: "HTTP /healthz · 10s interval" },
                    ]}
                  />
                ),
              }}
            />
          </Content>

          <Footer className="py-2.5 px-5 flex items-center justify-between text-xs text-[var(--sam-text-tertiary)]">
            <span>Aegis Control Plane · Template 01</span>
            <span className="sam-font-telemetry">CLICK ANY ROW CONFIGURE TO OPEN GPU DRAWER</span>
          </Footer>
        </Layout>
      </Layout>

      {/* Slide-over Record Editor Drawer */}
      <Drawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Configure ${editing.name}` : "Configure Service"}
        code={editing?.region.toUpperCase()}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" onClick={saveEdit}>
              Save Policy
            </Button>
          </div>
        }
      >
        {editing && (
          <div className="space-y-5">
            <Descriptions
              bordered
              size="sm"
              column={1}
              items={[
                { label: "Service ID", children: editing.id },
                { label: "Owner", children: editing.owner },
                { label: "Active Commit", children: editing.commit },
              ]}
            />

            <div className="space-y-1.5">
              <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                Replica Target
              </label>
              <InputNumber
                min={1}
                max={64}
                value={editReplicas}
                onChange={(v) => setEditReplicas(v ?? 1)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                Service SLA Tier
              </label>
              <Select
                value={editTier}
                onChange={(v) =>
                  setEditTier((v as ServiceRecord["tier"]) ?? "Standard")
                }
                options={[
                  { value: "Mission Critical", label: "Mission Critical (99.99%)" },
                  { value: "Standard", label: "Standard (99.90%)" },
                  { value: "Batch", label: "Batch / Async (99.50%)" },
                ]}
              />
            </div>
          </div>
        )}
      </Drawer>

      {/* Deploy New Service Modal */}
      <Modal
        open={createOpen}
        title="Deploy New Workload"
        code="SVC-NEW"
        okText="Launch Canary"
        onOk={handleCreateService}
        onCancel={() => setCreateOpen(false)}
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
              Service Identifier
            </label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. payments-router-prod"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                Primary Region
              </label>
              <Select
                value={newRegion}
                onChange={(v) => setNewRegion(String(v ?? "us-east-1"))}
                options={[
                  { value: "us-east-1", label: "US East (Virginia)" },
                  { value: "us-west-2", label: "US West (Oregon)" },
                  { value: "eu-central-1", label: "EU Central (Frankfurt)" },
                  { value: "ap-northeast-1", label: "AP Northeast (Tokyo)" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                Initial Replicas
              </label>
              <InputNumber
                min={2}
                max={48}
                value={newReplicas}
                onChange={(v) => setNewReplicas(v ?? 4)}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

/* ============================================================================
 * TEMPLATE 02 // PROVISIONING & ACCESS WIZARD
 * ============================================================================ */

interface ProvisionFormValues extends Record<string, unknown> {
  clusterId: string;
  environment: string;
  regionPath: string[];
  nodes: number;
  autoscale: [number, number];
  profile: string;
  launchDate: string;
  freezeWindow: [string, string];
  backupTime: string;
  enforceMtls: boolean;
  compliance: Array<string | number>;
  tagColor: string;
}

const REGION_CASCADER: CascaderOption[] = [
  {
    value: "na",
    label: "North America",
    children: [
      { value: "us-east-1", label: "us-east-1 (Virginia)" },
      { value: "us-west-2", label: "us-west-2 (Oregon)" },
    ],
  },
  {
    value: "eu",
    label: "Europe",
    children: [
      { value: "eu-central-1", label: "eu-central-1 (Frankfurt)" },
      { value: "eu-west-1", label: "eu-west-1 (Dublin)" },
    ],
  },
  {
    value: "apac",
    label: "Asia Pacific",
    children: [
      { value: "ap-northeast-1", label: "ap-northeast-1 (Tokyo)" },
      { value: "ap-southeast-1", label: "ap-southeast-1 (Singapore)" },
    ],
  },
];

const OPERATOR_TRANSFER: TransferItem[] = [
  { key: "op-1", title: "Elena Vance", description: "Principal SRE", tag: "SRE" },
  { key: "op-2", title: "Marcus Reid", description: "Security Architect", tag: "SEC" },
  { key: "op-3", title: "Sora Takahashi", description: "Platform Lead", tag: "CORE" },
  { key: "op-4", title: "Devon Brooks", description: "Database Ops", tag: "DATA" },
  { key: "op-5", title: "Priya Nair", description: "Network Engineer", tag: "NET" },
];

function ProvisioningWizard() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form] = useForm<ProvisionFormValues>();

  const [clusterId, setClusterId] = useState("inference-mesh-eu");
  const [environment, setEnvironment] = useState("production");
  const [regionPath, setRegionPath] = useState<string[]>(["eu", "eu-central-1"]);
  const [nodes, setNodes] = useState<number>(12);
  const [autoscale, setAutoscale] = useState<[number, number]>([6, 32]);
  const [profile, setProfile] = useState<string>("high-mem");

  const [launchDate, setLaunchDate] = useState("2026-12-18");
  const [freezeWindow, setFreezeWindow] = useState<[string, string]>([
    "2026-12-24",
    "2026-12-27",
  ]);
  const [backupTime, setBackupTime] = useState("02:30:00");
  const [enforceMtls, setEnforceMtls] = useState(true);
  const [compliance, setCompliance] = useState<Array<string | number>>([
    "soc2",
    "iso27001",
  ]);
  const [tagColor, setTagColor] = useState("#E5161B");

  const [adminKeys, setAdminKeys] = useState<string[]>(["op-1", "op-2"]);
  const [files, setFiles] = useState<UploadFile[]>([
    {
      uid: "tf-1",
      name: "cluster-policy-v2.4.tf",
      size: 18420,
      status: "done",
      percent: 100,
    },
  ]);

  const handleComplete = async () => {
    if (!clusterId.trim()) {
      message.error("Cluster ID is required");
      setStep(0);
      return;
    }
    setSubmitted(true);
    notification.success({
      title: "Provisioning Pipeline Triggered",
      code: "PROV-200",
      description: `${clusterId} queued in ${regionPath.join(" / ")} with ${adminKeys.length} authorized admins.`,
    });
  };

  const resetWizard = () => {
    setSubmitted(false);
    setStep(0);
  };

  if (submitted) {
    return (
      <Card title="Provisioning Pipeline Status" code="STAGE // COMPLETE">
        <Result
          status="success"
          title={`Cluster "${clusterId}" Queued for Provisioning`}
          subTitle={`Target region ${regionPath.join(" / ")} · ${nodes} base nodes (${autoscale[0]}–${autoscale[1]} autoscale) · ${adminKeys.length} admin operators assigned.`}
          extra={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="primary" onClick={resetWizard}>
                Provision Another Cluster
              </Button>
              <Button onClick={() => message.info("Downloaded Terraform plan JSON")}>
                Download Manifest
              </Button>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <Card
        title="Multi-Stage Cluster Provisioning"
        code={`STEP 0${step + 1} / 03`}
        extra={<Tag color="crimson">{environment.toUpperCase()}</Tag>}
      >
        <div className="space-y-6">
          <Steps
            current={step}
            onChange={setStep}
            items={[
              { title: "Compute Spec", description: "Topology & autoscaling" },
              { title: "Schedule & Policy", description: "Windows & compliance" },
              { title: "Access & Artifacts", description: "Operators & manifests" },
            ]}
          />

          <Form
            form={form}
            layout="vertical"
            onFinish={handleComplete}
            className="space-y-4"
          >
            {step === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormItem label="Cluster Identifier" required>
                  <Input
                    value={clusterId}
                    onChange={(e) => setClusterId(e.target.value)}
                    placeholder="e.g. inference-mesh-eu"
                  />
                </FormItem>

                <FormItem label="Target Environment">
                  <Select
                    value={environment}
                    onChange={(v) => setEnvironment(String(v ?? "production"))}
                    options={[
                      { value: "production", label: "Production (Strict)" },
                      { value: "staging", label: "Staging (Pre-Prod)" },
                      { value: "sandbox", label: "Sandbox (Ephemeral)" },
                    ]}
                  />
                </FormItem>

                <FormItem label="Region & Availability Zone">
                  <Cascader
                    options={REGION_CASCADER}
                    value={regionPath}
                    onChange={(vals) => setRegionPath(vals)}
                  />
                </FormItem>

                <FormItem label="Baseline Nodes">
                  <InputNumber
                    min={2}
                    max={64}
                    value={nodes}
                    onChange={(v) => setNodes(v ?? 2)}
                  />
                </FormItem>

                <div className="md:col-span-2 space-y-2">
                  <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    Autoscale Bounds ({autoscale[0]} – {autoscale[1]} nodes)
                  </label>
                  <div className="px-2 pt-1 pb-4">
                    <Slider
                      range
                      min={2}
                      max={64}
                      value={autoscale}
                      onChange={setAutoscale}
                      marks={{ 2: "2", 16: "16", 32: "32", 64: "64" }}
                    />
                  </div>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    Hardware Instance Profile
                  </label>
                  <RadioGroup
                    optionType="button"
                    buttonStyle="solid"
                    value={profile}
                    onChange={(v) => setProfile(String(v))}
                    options={[
                      { value: "standard", label: "Balanced Compute" },
                      { value: "high-mem", label: "High-Memory Alloy" },
                      { value: "gpu", label: "Accelerated GPU" },
                    ]}
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormItem label="Scheduled Launch Date">
                  <DatePicker value={launchDate} onChange={setLaunchDate} />
                </FormItem>

                <FormItem label="Daily Snapshot Window (UTC)">
                  <TimePicker value={backupTime} onChange={setBackupTime} />
                </FormItem>

                <div className="md:col-span-2">
                  <FormItem label="Change-Freeze Window">
                    <RangePicker value={freezeWindow} onChange={setFreezeWindow} />
                  </FormItem>
                </div>

                <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-[var(--sam-text-primary)]">
                      Enforce Mutual TLS 1.3
                    </div>
                    <div className="text-[11px] text-[var(--sam-text-tertiary)]">
                      Auto-rotate workload certs every 24h
                    </div>
                  </div>
                  <Switch checked={enforceMtls} onChange={setEnforceMtls} />
                </div>

                <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-[var(--sam-text-primary)]">
                      Cluster Identification Accent
                    </div>
                    <div className="text-[11px] text-[var(--sam-text-tertiary)]">
                      Shown on telemetry dashboards
                    </div>
                  </div>
                  <ColorPicker value={tagColor} onChange={setTagColor} showText />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    Required Compliance Guardrails
                  </label>
                  <CheckboxGroup
                    value={compliance}
                    onChange={setCompliance}
                    options={[
                      { value: "soc2", label: "SOC-2 Type II" },
                      { value: "iso27001", label: "ISO 27001" },
                      { value: "hipaa", label: "HIPAA Vault" },
                      { value: "gdpr", label: "GDPR Residency" },
                    ]}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    Assign Cluster Administrators
                  </label>
                  <Transfer
                    dataSource={OPERATOR_TRANSFER}
                    targetKeys={adminKeys}
                    onChange={(next) => setAdminKeys(next)}
                    titles={["Directory", "Cluster Admins"]}
                    showSearch
                  />
                </div>

                <div className="space-y-2">
                  <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                    Signed Infrastructure Manifests
                  </label>
                  <Upload
                    dragger
                    multiple
                    fileList={files}
                    onChange={setFiles}
                    hint="Drop .tf, .yaml, or signed policy JSON files"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[var(--sam-border-subtle)]">
              <Button
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                Previous Step
              </Button>

              {step < 2 ? (
                <Button
                  variant="primary"
                  onClick={() => setStep((s) => Math.min(2, s + 1))}
                >
                  Continue →
                </Button>
              ) : (
                <Button
                  variant="primary"
                  icon={<Rocket className="w-3.5 h-3.5" />}
                  onClick={handleComplete}
                >
                  Submit Provisioning Request
                </Button>
              )}
            </div>
          </Form>
        </div>
      </Card>

      {/* Live Manifest Preview Rail */}
      <Card title="Live Manifest Summary" code="DRY-RUN">
        <div className="space-y-4">
          <Progress
            percent={Math.round(((step + 1) / 3) * 100)}
            steps={6}
            label="WIZARD PROGRESS"
          />

          <Descriptions
            bordered
            size="sm"
            column={1}
            items={[
              { label: "Cluster", children: clusterId || "—" },
              { label: "Zone", children: regionPath.join(" / ") },
              { label: "Capacity", children: `${nodes} base (${autoscale[0]}–${autoscale[1]})` },
              { label: "Profile", children: profile.toUpperCase() },
              { label: "Launch", children: launchDate },
              { label: "Backup UTC", children: backupTime },
              {
                label: "mTLS 1.3",
                children: (
                  <Tag color={enforceMtls ? "success" : "warning"}>
                    {enforceMtls ? "ENFORCED" : "OPTIONAL"}
                  </Tag>
                ),
              },
              { label: "Compliance", children: `${compliance.length} policy packs` },
              { label: "Admins", children: `${adminKeys.length} operators` },
              { label: "Artifacts", children: `${files.length} manifest file(s)` },
            ]}
          />
        </div>
      </Card>
    </div>
  );
}

/* ============================================================================
 * TEMPLATE 03 // GOVERNANCE & AUDIT HUB
 * ============================================================================ */

const IAM_TREE_DATA: TreeNode[] = [
  {
    key: "iam-prod",
    title: "Production Workspaces",
    children: [
      { key: "iam-prod-read", title: "telemetry:read" },
      { key: "iam-prod-deploy", title: "releases:promote" },
      { key: "iam-prod-rollback", title: "releases:rollback" },
    ],
  },
  {
    key: "iam-sec",
    title: "Cryptographic Vault",
    children: [
      { key: "iam-sec-rotate", title: "keys:rotate" },
      { key: "iam-sec-audit", title: "audit:export" },
    ],
  },
  {
    key: "iam-billing",
    title: "Billing & Quotas",
    children: [
      { key: "iam-bill-view", title: "invoices:read" },
      { key: "iam-bill-cap", title: "quotas:adjust" },
    ],
  },
];

const AUDIT_EVENTS: Record<string, string> = {
  "2026-12-04": "Key Rotation",
  "2026-12-10": "SOC-2 Review",
  "2026-12-18": "DR Failover Drill",
  "2026-12-22": "Cert Renewal",
};

function GovernanceAuditHub() {
  const [selectedDate, setSelectedDate] = useState("2026-12-04");
  const [checkedScopes, setCheckedScopes] = useState<string[]>([
    "iam-prod-read",
    "iam-prod-deploy",
    "iam-sec-audit",
  ]);
  const [qrStatus, setQrStatus] = useState<QRCodeStatus>("active");
  const [tourOpen, setTourOpen] = useState(false);

  const [auditFeed, setAuditFeed] = useState<TimelineItem[]>([
    {
      key: "a1",
      color: "success",
      timestamp: "10:42 UTC",
      label: "POLICY VERIFIED",
      children: "Automated mTLS root certificate rotation succeeded across 4 clusters.",
    },
    {
      key: "a2",
      color: "crimson",
      timestamp: "09:15 UTC",
      label: "SCOPE ELEVATION",
      children: "Elena Vance approved 2-hour break-glass deploy token for eu-central-1.",
    },
    {
      key: "a3",
      color: "default",
      timestamp: "08:00 UTC",
      label: "LEDGER SNAPSHOT",
      children: "Daily immutable compliance digest archived (SHA-256: 7f09a4e).",
    },
  ]);

  const calendarCardRef = useRef<HTMLDivElement>(null);
  const iamCardRef = useRef<HTMLDivElement>(null);
  const mfaCardRef = useRef<HTMLDivElement>(null);
  const watermarkCardRef = useRef<HTMLDivElement>(null);

  const tourSteps: TourStep[] = [
    {
      title: "Compliance Schedule",
      description: "Track upcoming certificate renewals, failover drills, and security reviews directly on the interactive calendar.",
      target: () => calendarCardRef.current,
      placement: "bottom",
    },
    {
      title: "Granular IAM Scopes",
      description: "Search and toggle hierarchical permission trees with live cascade check states.",
      target: () => iamCardRef.current,
      placement: "left",
    },
    {
      title: "Hardware MFA Enrollment",
      description: "Provision deterministic SVG authenticator QR codes with live expired/scanned overlays.",
      target: () => mfaCardRef.current,
      placement: "top",
    },
    {
      title: "Protected Audit Artifacts",
      description: "Confidential evidence exports render with theme-aware canvas watermarks.",
      target: () => watermarkCardRef.current,
      placement: "top",
    },
  ];

  const appendAttestation = () => {
    const idx = auditFeed.length + 1;
    setAuditFeed((prev) => [
      {
        key: `att-${idx}`,
        color: "success",
        timestamp: "JUST NOW",
        label: "MANUAL ATTESTATION",
        children: `Operator recorded compliance sign-off for ${selectedDate} (${checkedScopes.length} IAM scopes verified).`,
      },
      ...prev,
    ]);
    message.success("Signed attestation appended to immutable timeline");
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Badge status="processing" />
          <div>
            <div className="sam-font-display text-xs font-semibold uppercase tracking-[0.1em]">
              Security Governance & SOC-2 Evidence Hub
            </div>
            <div className="text-xs text-[var(--sam-text-secondary)]">
              Calendar schedules, checkable IAM trees, immutable timelines, MFA QR provisioning, and watermarked exports.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            icon={<Compass className="w-3.5 h-3.5" />}
            onClick={() => setTourOpen(true)}
          >
            Start Guided Tour
          </Button>
          <Button
            size="sm"
            variant="primary"
            icon={<FileCheck2 className="w-3.5 h-3.5" />}
            onClick={appendAttestation}
          >
            Record Attestation
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div ref={calendarCardRef}>
          <Card
            title="Audit & Rotation Calendar"
            code={selectedDate}
            extra={
              <Tag color={AUDIT_EVENTS[selectedDate] ? "crimson" : "default"}>
                {AUDIT_EVENTS[selectedDate] ?? "NO SCHEDULED GATE"}
              </Tag>
            }
          >
            <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr] gap-4 items-start">
              <Calendar
                fullscreen={false}
                value={selectedDate}
                onSelect={setSelectedDate}
                cellRender={(dateStr) =>
                  AUDIT_EVENTS[dateStr] ? (
                    <span className="mt-0.5 inline-block w-1.5 h-1.5 rounded-full bg-[var(--sam-accent)]" />
                  ) : null
                }
              />

              <div className="space-y-2.5">
                <div className="sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
                  SCHEDULED COMPLIANCE GATES
                </div>
                <div className="space-y-1.5">
                  {Object.entries(AUDIT_EVENTS).map(([iso, label]) => {
                    const active = selectedDate === iso;
                    return (
                      <button
                        key={iso}
                        type="button"
                        onClick={() => setSelectedDate(iso)}
                        className={
                          active
                            ? "w-full text-left px-3 py-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-accent-border)] bg-[var(--sam-accent-soft)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                            : "w-full text-left px-3 py-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] hover:border-[var(--sam-border-control)] flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        }
                      >
                        <span className="text-xs font-medium text-[var(--sam-text-primary)]">
                          {label}
                        </span>
                        <span className="sam-font-telemetry text-[10px] text-[var(--sam-accent-text)]">
                          {iso}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div ref={iamCardRef}>
          <Card
            title="IAM Permission Scope Matrix"
            code={`${checkedScopes.length} SCOPES`}
            extra={<KeyRound className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />}
          >
            <Tree
              treeData={IAM_TREE_DATA}
              checkable
              showLine
              searchable
              searchPlaceholder="Filter permission scopes..."
              defaultExpandAll
              checkedKeys={checkedScopes}
              onCheck={(keys) => setCheckedScopes(keys)}
            />
          </Card>
        </div>

        <Card title="Immutable Audit Stream" code="SHA-256">
          <Timeline items={auditFeed} pending="Listening for signed control-plane events..." />
        </Card>

        <div className="space-y-5">
          <div ref={mfaCardRef}>
            <Card
              title="Hardware MFA Enrollment"
              code="FIDO2 // TOTP"
              extra={
                <Segmented
                  size="sm"
                  value={qrStatus}
                  onChange={(v) => setQrStatus(v as QRCodeStatus)}
                  options={[
                    { value: "active", label: "Active" },
                    { value: "expired", label: "Expired" },
                    { value: "scanned", label: "Verified" },
                  ]}
                />
              }
            >
              <div className="flex flex-wrap items-center gap-5">
                <QRCode
                  value="otpauth://totp/SamaritanCloud:ops@enterprise.io?secret=JBSWY3DPEHPK3PXP"
                  size={132}
                  status={qrStatus}
                  showEmblem
                  onRefresh={() => {
                    setQrStatus("active");
                    message.success("Generated fresh TOTP enrollment token");
                  }}
                />
                <div className="flex-1 min-w-[180px] space-y-2 text-xs text-[var(--sam-text-secondary)]">
                  <div className="flex items-center gap-1.5 text-[var(--sam-text-primary)] font-medium">
                    <Lock className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
                    <span>Zero-Trust Operator Pairing</span>
                  </div>
                  <p className="leading-relaxed">
                    Scan with an enterprise authenticator to bind hardware MFA before approving production key rotations.
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--sam-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>256-bit deterministic matrix</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div ref={watermarkCardRef}>
            <Watermark
              content={["CONFIDENTIAL", "SOC-2 EVIDENCE"]}
              className="rounded-[var(--sam-radius-md)] overflow-hidden"
            >
              <Card
                title="Protected Evidence Export"
                code="RESTRICTED"
                extra={
                  <Button
                    size="sm"
                    variant="obsidian"
                    onClick={() => message.success("Signed PDF evidence bundle downloaded")}
                  >
                    Export Signed PDF
                  </Button>
                }
              >
                <Descriptions
                  size="sm"
                  column={2}
                  items={[
                    { label: "Audit Period", children: "FY26 Q4" },
                    { label: "Active Scopes", children: `${checkedScopes.length} verified` },
                    { label: "Selected Gate", children: selectedDate },
                    { label: "Integrity Hash", children: "9f82c10e...a4b2" },
                  ]}
                />
              </Card>
            </Watermark>
          </div>
        </div>
      </div>

      <Tour
        open={tourOpen}
        steps={tourSteps}
        onClose={() => setTourOpen(false)}
        onFinish={() => {
          setTourOpen(false);
          message.success("Governance Hub tour completed");
        }}
      />
    </div>
  );
}

/* ============================================================================
 * TEMPLATES PAGE ROOT
 * ============================================================================ */

export default function TemplatesPage() {
  const [template, setTemplate] = useState<TemplateId>("console");

  return (
    <StudioShell>
      <div className="space-y-6">
        <section className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-5 sm:p-6 shadow-[var(--sam-shadow-sm)] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 bg-[var(--sam-accent)] text-white sam-font-telemetry text-[10px] font-semibold tracking-[0.12em]">
                PRODUCTION TEMPLATES
              </span>
              <span className="sam-font-telemetry text-[11px] uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
                3 REAL-WORLD ENTERPRISE ARCHETYPES
              </span>
            </div>
            <h1 className="sam-font-display text-2xl sm:text-3xl font-semibold uppercase tracking-[0.06em] text-[var(--sam-text-primary)]">
              Full-Scale Product Templates
            </h1>
            <p className="text-sm text-[var(--sam-text-secondary)] max-w-2xl">
              End-to-end commercial application blueprints assembled purely from Samaritan UI modules—stress-testing dense tables, multi-stage forms, drawers, modals, calendars, trees, and guided tours.
            </p>
          </div>

          <Segmented<TemplateId>
            value={template}
            onChange={setTemplate}
            options={[
              {
                value: "console",
                label: "Cloud Ops Console",
                icon: <Activity className="w-3.5 h-3.5" />,
              },
              {
                value: "wizard",
                label: "Provisioning Wizard",
                icon: <Sliders className="w-3.5 h-3.5" />,
              },
              {
                value: "governance",
                label: "Governance Hub",
                icon: <Shield className="w-3.5 h-3.5" />,
              },
            ]}
          />
        </section>

        {template === "console" && <CloudOperationsConsole />}
        {template === "wizard" && <ProvisioningWizard />}
        {template === "governance" && <GovernanceAuditHub />}
      </div>
    </StudioShell>
  );
}
