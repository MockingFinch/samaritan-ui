"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  Cpu,
  Layers,
  LayoutGrid,
  PanelRightOpen,
  Send,
  Shield,
  Sliders,
  Sparkles,
} from "lucide-react";
import { StudioShell } from "@/components/studio/StudioShell";
import {
  CATALOG_CATEGORIES,
  COMPONENT_CATALOG,
} from "@/components/studio/component-catalog";
import {
  Alert,
  Badge,
  Button,
  Card,
  CheckboxGroup,
  Drawer,
  Input,
  Modal,
  Progress,
  Segmented,
  Select,
  Statistic,
  Switch,
  Tabs,
  Tag,
  message,
  notification,
  type SelectOption,
} from "@/design-system";

const REGION_OPTIONS: SelectOption[] = [
  { value: "us-east-1", label: "US East (Virginia)", group: "Americas", description: "12ms RTT" },
  { value: "eu-central-1", label: "EU Central (Frankfurt)", group: "Europe", description: "89ms RTT" },
  { value: "ap-northeast-1", label: "AP Northeast (Tokyo)", group: "Asia-Pacific", description: "112ms RTT" },
];

export default function OverviewPage() {
  const [serviceName, setServiceName] = useState("inference-gateway-prod");
  const [regions, setRegions] = useState<Array<string | number>>(["us-east-1", "eu-central-1"]);
  const [envTab, setEnvTab] = useState<string>("production");
  const [zeroDowntime, setZeroDowntime] = useState(true);
  const [auditSigned, setAuditSigned] = useState(true);
  const [gates, setGates] = useState<Array<string | number>>(["Canary Probes", "Immutable Audit"]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deploying, setDeploying] = useState(false);

  const countByCategory = (catId: string) =>
    COMPONENT_CATALOG.filter((c) => c.category === catId).length;

  return (
    <StudioShell>
      {/* Hero */}
      <section className="mb-10 pb-8 border-b border-[var(--sam-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="rounded-[var(--sam-radius-xs)] px-2 py-0.5 bg-[var(--sam-accent)] text-white sam-font-telemetry text-[10px] font-semibold tracking-[0.14em] uppercase">
                COMPLETE SYSTEM // {COMPONENT_CATALOG.length} MODULES
              </span>
              <span className="sam-font-telemetry text-[11px] tracking-[0.1em] uppercase text-[var(--sam-text-secondary)]">
                6PX CONCENTRIC GEOMETRY · 0.5× GPU MOTION · CLINICAL &amp; OBSIDIAN
              </span>
            </div>

            <h1 className="sam-font-display text-3xl sm:text-5xl font-semibold tracking-[0.06em] uppercase text-[var(--sam-text-primary)] leading-[1.08]">
              SAMARITAN DESIGN SYSTEM
            </h1>
            <p className="mt-3.5 max-w-2xl text-sm sm:text-[15px] text-[var(--sam-text-secondary)] leading-relaxed">
              A complete Ant-Design-scale React &amp; Next.js component library engineered for large-scale web products—unifying{" "}
              <em>Person of Interest</em>&apos;s institutional alloy framing and surgical crimson signals with approachable 6px concentric corners, contrast-calibrated Obsidian Dark mode, and crisp 0.5× compositor-thread motion.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
            <Link href="/components">
              <Button variant="primary" icon={<LayoutGrid className="w-3.5 h-3.5" />}>
                Browse All {COMPONENT_CATALOG.length} Modules
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="obsidian" icon={<Sparkles className="w-3.5 h-3.5" />}>
                App Templates
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Live KPI + Product Composite Proof */}
      <section className="mb-12 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card size="sm">
            <Statistic
              title="Exported Modules"
              value={COMPONENT_CATALOG.length}
              suffix="+"
              trend="up"
              trendValue="100% AntD Parity"
            />
          </Card>
          <Card size="sm">
            <Statistic
              title="Motion Latency"
              value={120}
              suffix="ms"
              trend="flat"
              trendValue="0.5× Locked GPU"
            />
          </Card>
          <Card size="sm">
            <Statistic
              title="Dark Border Contrast"
              value={3.2}
              precision={1}
              suffix=":1"
              trend="up"
              trendValue="WCAG Non-Text"
            />
          </Card>
          <Card size="sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)]">
                  System Readiness
                </span>
                <Badge status="processing" text="VERIFIED" />
              </div>
              <Progress percent={100} size="sm" status="success" />
            </div>
          </Card>
        </div>

        <Card
          title="Live Product Workbench // Release Control Plane"
          code="INTERACTIVE"
          extra={
            <div className="flex items-center gap-2">
              <Segmented
                size="sm"
                value={envTab}
                onChange={setEnvTab}
                options={[
                  { label: "Staging", value: "staging" },
                  { label: "Production", value: "production" },
                ]}
              />
              <Button
                variant="default"
                size="sm"
                icon={<PanelRightOpen className="w-3.5 h-3.5" />}
                onClick={() => setDrawerOpen(true)}
              >
                Manifest
              </Button>
            </div>
          }
        >
          <Tabs
            defaultActiveKey="policy"
            items={[
              {
                key: "policy",
                label: "Deployment Policy",
                icon: <Cpu className="w-3.5 h-3.5" />,
                children: (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                    <div className="space-y-4">
                      <div>
                        <label className="block sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)] mb-1.5">
                          Service Identifier ({envTab.toUpperCase()})
                        </label>
                        <Input
                          value={serviceName}
                          onChange={(e) => setServiceName(e.target.value)}
                          prefix={<Layers className="w-3.5 h-3.5" />}
                          allowClear
                        />
                      </div>
                      <div>
                        <label className="block sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)] mb-1.5">
                          Target Clusters
                        </label>
                        <Select
                          mode="multiple"
                          showSearch
                          allowClear
                          options={REGION_OPTIONS}
                          value={regions}
                          onChange={setRegions}
                        />
                      </div>
                    </div>

                    <div className="space-y-4 md:border-l border-[var(--sam-border-subtle)] md:pl-6">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
                            Zero-Downtime Blue/Green Rollout
                          </div>
                          <div className="text-xs text-[var(--sam-text-tertiary)]">
                            Progressive traffic shift verified by synthetic health checks
                          </div>
                        </div>
                        <Switch
                          checked={zeroDowntime}
                          onChange={setZeroDowntime}
                          checkedChildren="ON"
                          unCheckedChildren="OFF"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
                            Cryptographic Audit Ledger
                          </div>
                          <div className="text-xs text-[var(--sam-text-tertiary)]">
                            Sign every release mutation with hardware attestation
                          </div>
                        </div>
                        <Switch
                          checked={auditSigned}
                          onChange={setAuditSigned}
                          checkedChildren="ON"
                          unCheckedChildren="OFF"
                        />
                      </div>
                      <CheckboxGroup
                        options={["Canary Probes", "Immutable Audit", "Auto Rollback"]}
                        value={gates}
                        onChange={setGates}
                      />
                    </div>

                    <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--sam-border-subtle)]">
                      <div className="flex flex-wrap items-center gap-2">
                        <Tag color="crimson" variant="outlined">
                          {envTab.toUpperCase()}
                        </Tag>
                        <Tag variant="bracket">{regions.length} REGIONS</Tag>
                        <Tag color="success">{gates.length} GATES ARMED</Tag>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="default"
                          icon={<Bell className="w-3.5 h-3.5" />}
                          onClick={() =>
                            notification.info({
                              title: "Dry-Run Validated",
                              code: "PLAN-OK",
                              description: `No breaking schema drifts detected for ${serviceName}.`,
                            })
                          }
                        >
                          Run Notification
                        </Button>
                        <Button
                          variant="primary"
                          icon={<Send className="w-3.5 h-3.5" />}
                          onClick={() => setModalOpen(true)}
                        >
                          Publish Release
                        </Button>
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: "guardrails",
                label: "Guardrails",
                icon: <Shield className="w-3.5 h-3.5" />,
                badge: "02",
                children: (
                  <div className="space-y-3 pt-1">
                    <Alert
                      type="success"
                      message="All pre-flight verification policies passed"
                      description="Regional quotas, TLS certificate lifetimes, and IAM scopes are within nominal parameters."
                    />
                    <Alert
                      type="warning"
                      message="AP-Northeast capacity approaching 82%"
                      description="Consider enabling elastic autoscaling before peak traffic windows."
                    />
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </section>

      {/* Complete Category Directory */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="sam-font-display text-base font-semibold tracking-[0.12em] uppercase text-[var(--sam-text-primary)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-[2px] bg-[var(--sam-accent)] inline-block" />
            COMPLETE COMPONENT CATALOG BY CATEGORY
          </h2>
          <span className="sam-font-telemetry text-[11px] text-[var(--sam-text-tertiary)]">
            PRESS ⌘K ANYWHERE TO JUMP TO ANY COMPONENT
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {CATALOG_CATEGORIES.map((cat) => {
            const count = countByCategory(cat.id);
            const samples = COMPONENT_CATALOG.filter((c) => c.category === cat.id)
              .slice(0, 5)
              .map((c) => c.name);
            return (
              <Link key={cat.id} href={`/components?category=${cat.id}`}>
                <Card
                  hoverable
                  title={cat.label}
                  code={`${count} ITEMS`}
                  className="h-full"
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    <p className="text-xs text-[var(--sam-text-secondary)] leading-relaxed">
                      {cat.description}
                    </p>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1">
                        {samples.map((s) => (
                          <span
                            key={s}
                            className="rounded-[var(--sam-radius-xs)] px-1.5 py-0.5 border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] sam-font-telemetry text-[10px] text-[var(--sam-text-secondary)]"
                          >
                            {s}
                          </span>
                        ))}
                        {count > 5 && (
                          <span className="sam-font-telemetry text-[10px] text-[var(--sam-accent-text)] px-1 py-0.5">
                            +{count - 5} more
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-[var(--sam-border-subtle)] sam-font-telemetry text-[10px] uppercase tracking-[0.1em] text-[var(--sam-text-secondary)]">
                        <span>OPEN CATEGORY</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <Modal
        open={modalOpen}
        title="Confirm Production Release"
        code="DEPLOY"
        confirmLoading={deploying}
        okText="Execute Rollout"
        onCancel={() => !deploying && setModalOpen(false)}
        onOk={() => {
          setDeploying(true);
          window.setTimeout(() => {
            setDeploying(false);
            setModalOpen(false);
            message.success({
              title: "RELEASE SCHEDULED",
              content: `${serviceName} queued across ${regions.length} cluster(s).`,
            });
          }, 700);
        }}
      >
        <p className="text-[var(--sam-text-secondary)]">
          Deploy <strong className="text-[var(--sam-text-primary)]">{serviceName}</strong> to{" "}
          <span className="sam-font-telemetry text-[var(--sam-accent-text)]">
            {envTab.toUpperCase()}
          </span>{" "}
          ({regions.join(", ") || "no regions"})?
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        title="Release Manifest Preview"
        code="JSON"
        extra={<Sliders className="w-3.5 h-3.5 text-[var(--sam-text-secondary)]" />}
        onClose={() => setDrawerOpen(false)}
      >
        <pre className="rounded-[var(--sam-radius-sm)] p-4 border border-[var(--sam-border)] bg-[var(--sam-bg-input)] sam-font-telemetry text-xs leading-relaxed overflow-x-auto">
{JSON.stringify(
  {
    service: serviceName,
    environment: envTab,
    regions,
    zeroDowntime,
    auditSigned,
    gates,
  },
  null,
  2
)}
        </pre>
      </Drawer>
    </StudioShell>
  );
}
