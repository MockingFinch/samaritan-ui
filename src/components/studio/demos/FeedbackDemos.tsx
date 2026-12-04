"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  Alert,
  ApertureReveal,
  Button,
  Card,
  Drawer,
  Input,
  Modal,
  Popconfirm,
  Progress,
  Result,
  SamaritanVoice,
  ScrambleText,
  Segmented,
  Skeleton,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonImage,
  SkeletonInput,
  Spin,
  Switch,
  Tag,
  Watermark,
  message,
  notification,
  type Placement,
  type ResultStatus,
} from "@/design-system";
import { SpecimenBlock } from "@/components/studio/CodeSnippet";
import type { DemoSectionProps } from "./GeneralLayoutNavDemos";

/* ============================================================================
 * 06 // FEEDBACK
 * ============================================================================ */

function ModalSpecimen() {
  const [standardOpen, setStandardOpen] = useState(false);
  const [dangerOpen, setDangerOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleDangerConfirm = () => {
    setConfirming(true);
    window.setTimeout(() => {
      setConfirming(false);
      setDangerOpen(false);
      message.success("Staging replica cluster decommissioned");
    }, 900);
  };

  return (
    <SpecimenBlock
      id="modal"
      index="56"
      name="Modal"
      category="FEEDBACK"
      motionTag="0.5× portal aperture · crimson top beam"
      description="Accessible portal dialogs with institutional alloy header strip, keyboard Escape handling, backdrop blur, and async confirmLoading support."
      code={`<Modal
  open={open}
  title="Promote Release v2.4.0"
  code="OPS-409"
  okText="Confirm Promotion"
  onOk={handleConfirm}
  onCancel={() => setOpen(false)}
>
  <p>Shift 100% of production traffic to release v2.4.0?</p>
</Modal>`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={() => setStandardOpen(true)}>
          Open Standard Modal
        </Button>
        <Button variant="default" danger onClick={() => setDangerOpen(true)}>
          Open Async Destructive Modal
        </Button>
      </div>

      <Modal
        open={standardOpen}
        title="Promote Release Candidate"
        code="REL-204"
        okText="Promote Now"
        onOk={() => {
          setStandardOpen(false);
          message.success("Release v2.4.0 queued for global rollout");
        }}
        onCancel={() => setStandardOpen(false)}
      >
        <div className="space-y-3 text-sm text-[var(--sam-text-secondary)]">
          <p>
            All 14 integration checks passed with zero error budget regression. Confirming will transition <strong className="text-[var(--sam-text-primary)]">us-east-1</strong> and <strong className="text-[var(--sam-text-primary)]">eu-central-1</strong> to build <code className="sam-font-telemetry text-xs">v2.4.0-rc3</code>.
          </p>
          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3 sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
            ROLLOUT STRATEGY: BLUE/GREEN · HEALTH PROBE: 30S · AUTO-ROLLBACK: ARMED
          </div>
        </div>
      </Modal>

      <Modal
        open={dangerOpen}
        title="Decommission Staging Cluster"
        code="HAZ-09"
        okText="Delete Permanently"
        okDanger
        confirmLoading={confirming}
        onOk={handleDangerConfirm}
        onCancel={() => !confirming && setDangerOpen(false)}
      >
        <p className="text-sm text-[var(--sam-text-secondary)]">
          This action drains all active pods in <strong className="text-[var(--sam-text-primary)]">staging-eu-west</strong> and releases ephemeral volumes. Snapshots remain archived for 30 days.
        </p>
      </Modal>
    </SpecimenBlock>
  );
}

function DrawerSpecimen() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement>("right");
  const [serviceName, setServiceName] = useState("billing-webhook-worker");

  const openFrom = (edge: Placement) => {
    setPlacement(edge);
    setOpen(true);
  };

  return (
    <SpecimenBlock
      id="drawer"
      index="57"
      name="Drawer"
      category="FEEDBACK"
      motionTag="0.5× pure GPU translate3d · 4-edge dock"
      description="Zero-layout-thrash slide-over workspace panel anchoring to right, left, top, or bottom edges for record inspection and side-by-side editing."
      code={`<Drawer
  open={open}
  placement="right"
  title="Service Configuration"
  code="SVC-01"
  onClose={() => setOpen(false)}
  footer={<Button variant="primary">Save Changes</Button>}
>
  ...
</Drawer>`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        {(["right", "left", "top", "bottom"] as const).map((edge) => (
          <Button
            key={edge}
            variant={edge === "right" ? "obsidian" : "default"}
            onClick={() => openFrom(edge)}
          >
            Open {edge.toUpperCase()} Drawer
          </Button>
        ))}
      </div>

      <Drawer
        open={open}
        placement={placement}
        title="Edit Service Policy"
        code={`EDGE // ${placement.toUpperCase()}`}
        onClose={() => setOpen(false)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false);
                message.success(`Updated policy for ${serviceName}`);
              }}
            >
              Apply Policy
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
              Service Identifier
            </label>
            <Input
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
            />
          </div>
          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3.5 space-y-2">
            <div className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
              ACTIVE CONCURRENCY LIMITS
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--sam-text-secondary)]">Max Replicas</span>
              <span className="sam-font-telemetry text-[var(--sam-text-primary)]">32 pods</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--sam-text-secondary)]">Timeout Ceiling</span>
              <span className="sam-font-telemetry text-[var(--sam-text-primary)]">15,000 ms</span>
            </div>
          </div>
        </div>
      </Drawer>
    </SpecimenBlock>
  );
}

function MessageSpecimen() {
  const triggerLoading = () => {
    const id = message.loading("Synchronizing schema across replicas...", 0);
    window.setTimeout(() => {
      message.dismiss(id);
      message.success("All 4 replicas converged cleanly");
    }, 1100);
  };

  return (
    <SpecimenBlock
      id="message"
      index="58"
      name="Message (Toast)"
      category="FEEDBACK"
      motionTag="0.5× top-center stack · GPU drain bar"
      description="Imperative global feedback notifications mounted automatically by ConfigProvider with semantic accents and auto-drain timing rails."
      code={`message.success("Deployment complete");
message.warning("Rate limit reached 85%");
message.error("TLS handshake failed");`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Button onClick={() => message.info("Snapshot scheduled for 02:00 UTC")}>
          Info
        </Button>
        <Button variant="primary" onClick={() => message.success("Policy revision published")}>
          Success
        </Button>
        <Button onClick={() => message.warning("Replica lag exceeded 250ms threshold")}>
          Warning
        </Button>
        <Button danger onClick={() => message.error("Webhook delivery failed with HTTP 502")}>
          Error
        </Button>
        <Button variant="obsidian" onClick={triggerLoading}>
          Async Loading → Success
        </Button>
      </div>
    </SpecimenBlock>
  );
}

function NotificationSpecimen() {
  return (
    <SpecimenBlock
      id="notification"
      index="59"
      name="Notification"
      category="FEEDBACK"
      motionTag="0.5× 4-corner alloy cards · action slots"
      description="Structured corner-stacked system notifications carrying telemetry codes, multi-line descriptions, and inline interactive action buttons."
      code={`notification.success({
  title: "Canary Promoted",
  code: "REL-882",
  description: "Traffic cutover finished in 14.2 seconds with 0 errors.",
  placement: "topRight",
});`}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="primary"
          icon={<Bell className="w-3.5 h-3.5" />}
          onClick={() =>
            notification.success({
              title: "Canary Promoted to 100%",
              code: "REL-882",
              description: "All 3 regional edge clusters passed latency and error-rate gates.",
              placement: "topRight",
            })
          }
        >
          Top Right (Success)
        </Button>
        <Button
          onClick={() =>
            notification.warning({
              title: "Quota Threshold Reached",
              code: "QUOTA-85",
              description: "eu-central-1 GPU pool is operating at 86% allocation.",
              placement: "bottomRight",
              action: (
                <Button size="sm" variant="primary" onClick={() => message.info("Opened capacity planner")}>
                  Scale Pool
                </Button>
              ),
            })
          }
        >
          Bottom Right + Action
        </Button>
        <Button
          onClick={() =>
            notification.info({
              title: "Audit Digest Ready",
              code: "AUD-104",
              description: "Monthly SOC-2 compliance bundle has been signed and archived.",
              placement: "topLeft",
            })
          }
        >
          Top Left (Info)
        </Button>
        <Button
          danger
          onClick={() =>
            notification.error({
              title: "Ingress Circuit Open",
              code: "NET-503",
              description: "Upstream auth-broker exceeded failure budget. Rerouting to standby.",
              placement: "bottomLeft",
            })
          }
        >
          Bottom Left (Error)
        </Button>
      </div>
    </SpecimenBlock>
  );
}

function AlertSpecimen() {
  const [closed, setClosed] = useState(false);

  return (
    <SpecimenBlock
      id="alert"
      index="60"
      name="Alert"
      category="FEEDBACK"
      motionTag="0.5× smooth dismiss · optional hazard bar"
      description="Inline contextual status banners supporting info, success, warning, and error semantics, optional action triggers, and critical hazard striping."
      code={`<Alert
  type="warning"
  message="Certificate Renewal Scheduled"
  description="Edge TLS certificates rotate in 48 hours."
  closable
  action={<Button size="sm">Inspect</Button>}
/>`}
    >
      <div className="space-y-3">
        <Alert
          type="info"
          message="Scheduled Maintenance Window"
          description="Control-plane read replicas in ap-northeast-1 will perform a zero-downtime kernel patch on Sunday at 03:00 UTC."
          showIcon
        />
        <Alert
          type="success"
          message="Cryptographic Ledger Verified"
          description="12,480 signed deployment artifacts matched remote transparency roots."
          showIcon
        />
        {!closed ? (
          <Alert
            type="warning"
            message="API Deprecation Notice"
            description="v1/telemetry endpoints retire in 30 days. Migrate clients to v2/stream."
            showIcon
            closable
            onClose={() => setClosed(true)}
            action={
              <Button size="sm" variant="default" onClick={() => message.info("Opened migration guide")}>
                Migration Guide
              </Button>
            }
          />
        ) : (
          <Button size="sm" variant="dashed" onClick={() => setClosed(false)}>
            Restore Dismissed Warning Alert
          </Button>
        )}
        <Alert
          type="error"
          hazard
          showIcon
          message="Failover Guardrail Triggered"
          description="Error rate crossed 2.0% in canary shard B. Automatic rollback completed."
        />
      </div>
    </SpecimenBlock>
  );
}

function PopconfirmSpecimen() {
  return (
    <SpecimenBlock
      id="popconfirm"
      index="61"
      name="Popconfirm"
      category="FEEDBACK"
      motionTag="0.5× anchored aperture confirmation"
      description="Lightweight inline confirmation popover preventing accidental destructive operations without disrupting context with a full modal."
      code={`<Popconfirm
  title="Revoke production API key?"
  description="Services using this key will fail authentication immediately."
  okText="Revoke Key"
  okDanger
  onConfirm={() => message.success("Key revoked")}
>
  <Button danger>Revoke Key</Button>
</Popconfirm>`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Popconfirm
          title="Revoke production API key?"
          description="Active clients using key_prod_91c2 will immediately receive HTTP 401."
          okText="Revoke Key"
          okDanger
          onConfirm={() => {
            message.success("API key revoked and logged");
          }}
        >
          <Button variant="default" danger icon={<Trash2 className="w-3.5 h-3.5" />}>
            Revoke API Key
          </Button>
        </Popconfirm>

        <Popconfirm
          title="Flush regional edge cache?"
          description="Re-warming takes approximately 8 seconds across 12 PoPs."
          okText="Flush Cache"
          placement="top"
          onConfirm={async () => {
            await new Promise((r) => window.setTimeout(r, 700));
            message.success("Edge cache purged globally");
          }}
        >
          <Button variant="obsidian" icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Async Cache Purge
          </Button>
        </Popconfirm>
      </div>
    </SpecimenBlock>
  );
}

function ProgressSpecimen() {
  const [percent, setPercent] = useState(68);

  return (
    <SpecimenBlock
      id="progress"
      index="62"
      name="Progress"
      category="FEEDBACK"
      motionTag="0.5× hatched fill · segmented & radial SVG"
      description="Hatched linear bars, discrete segmented step rails, circular rings, and dashboard telemetry gauges with tabular percentage readouts."
      code={`<Progress percent={68} status="active" label="CLUSTER SYNC" />
<Progress percent={68} steps={12} />
<Progress type="circle" percent={68} />
<Progress type="dashboard" percent={84} status="success" />`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => setPercent((p) => Math.max(0, p - 15))}>
            −15%
          </Button>
          <Button size="sm" variant="primary" onClick={() => setPercent((p) => Math.min(100, p + 15))}>
            +15%
          </Button>
          <Button size="sm" variant="default" onClick={() => setPercent(100)}>
            Complete (100%)
          </Button>
          <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)] ml-2">
            CURRENT: {percent}%
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-4">
            <Progress
              percent={percent}
              status={percent === 100 ? "success" : "active"}
              label="ROLLOUT CONVERGENCE"
            />
            <Progress percent={percent} steps={12} label="SHARD QUORUM (12 NODES)" />
            <Progress percent={42} status="exception" label="QUOTA BREACH" />
          </div>

          <div className="flex flex-wrap items-center justify-around gap-5">
            <Progress
              type="circle"
              percent={percent}
              status={percent === 100 ? "success" : "normal"}
            />
            <Progress type="dashboard" percent={88} status="success" />
            <Progress type="circle" size="sm" percent={34} status="exception" />
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

const RESULT_COPY: Record<ResultStatus, { title: string; subTitle: string }> = {
  success: {
    title: "Cluster Provisioned Successfully",
    subTitle: "All 12 compute nodes passed mTLS verification and joined mesh eu-central-1.",
  },
  info: {
    title: "Compliance Review In Progress",
    subTitle: "Automated static analysis is scanning 4 container manifests (~90s remaining).",
  },
  warning: {
    title: "Partial Rollout Completed",
    subTitle: "3 of 4 zones converged. ap-southeast-1 is held pending manual approval.",
  },
  error: {
    title: "Deployment Verification Failed",
    subTitle: "Health probe returned HTTP 503 on canary shard. Traffic remains on v2.3.9.",
  },
  "403": {
    title: "403 // Insufficient Clearance",
    subTitle: "Your current IAM role lacks write permission for production key vaults.",
  },
  "404": {
    title: "404 // Resource Not Found",
    subTitle: "The requested deployment manifest or trace ID does not exist in this workspace.",
  },
  "500": {
    title: "500 // Control Plane Exception",
    subTitle: "An unexpected upstream fault occurred. Trace ID: req_94e8c02f.",
  },
};

function ResultSpecimen() {
  const [status, setStatus] = useState<ResultStatus>("success");

  return (
    <SpecimenBlock
      id="result"
      index="63"
      name="Result"
      category="FEEDBACK"
      motionTag="Full-state outcome & HTTP fault views"
      description="Structured end-of-flow status displays for success, warning, error, info, and HTTP 403/404/500 states."
      code={`<Result
  status="success"
  title="Cluster Provisioned Successfully"
  subTitle="All 12 compute nodes passed mTLS verification."
  extra={<Button variant="primary">Open Console</Button>}
/>`}
    >
      <div className="space-y-4">
        <Segmented
          value={status}
          onChange={(v) => setStatus(v as ResultStatus)}
          options={[
            { value: "success", label: "Success" },
            { value: "info", label: "Info" },
            { value: "warning", label: "Warning" },
            { value: "error", label: "Error" },
            { value: "403", label: "403" },
            { value: "404", label: "404" },
            { value: "500", label: "500" },
          ]}
        />

        <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]">
          <Result
            status={status}
            title={RESULT_COPY[status].title}
            subTitle={RESULT_COPY[status].subTitle}
            extra={
              <div className="flex items-center gap-2">
                <Button variant="primary" onClick={() => message.info(`Action executed (${status})`)}>
                  Primary Action
                </Button>
                <Button onClick={() => setStatus("success")}>Reset</Button>
              </div>
            }
          />
        </div>
      </div>
    </SpecimenBlock>
  );
}

function SkeletonSpecimen() {
  const [loading, setLoading] = useState(true);

  return (
    <SpecimenBlock
      id="skeleton"
      index="64"
      name="Skeleton"
      category="FEEDBACK"
      motionTag="Diagonal-hatched GPU shimmer sweep"
      description="Diagonal-hatched placeholder architecture preventing layout shift across cards, rows, avatars, buttons, inputs, and media slots."
      code={`<Skeleton loading={loading} active avatar rows={3}>
  <Card title="Service Overview">Loaded content...</Card>
</Skeleton>`}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Switch checked={loading} onChange={setLoading} checkedChildren="LOAD" unCheckedChildren="LIVE" />
          <span className="text-xs text-[var(--sam-text-secondary)]">
            Toggle loading state to preview skeleton-to-content transition
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
            <Skeleton loading={loading} active avatar rows={3}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="sam-font-display text-sm font-semibold uppercase tracking-[0.08em]">
                    Billing Settlement Engine
                  </span>
                  <Tag color="success">ACTIVE</Tag>
                </div>
                <p className="text-xs text-[var(--sam-text-secondary)] leading-relaxed">
                  Processing 1,420 transactions/sec across 3 isolated ledger partitions with zero reconciliation drift.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Button size="sm" variant="primary">Inspect Metrics</Button>
                  <Button size="sm">View Logs</Button>
                </div>
              </div>
            </Skeleton>
          </div>

          <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-3">
            <div className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
              ATOMIC PLACEHOLDER PRIMITIVES
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SkeletonAvatar active />
              <SkeletonInput active />
              <SkeletonButton active />
            </div>
            <SkeletonImage active className="!w-full !h-20" />
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function SpinSpecimen() {
  const [spinning, setSpinning] = useState(true);

  return (
    <SpecimenBlock
      id="spin"
      index="65"
      name="Spin"
      category="FEEDBACK"
      motionTag="Counter-rotating concentric optical reticle"
      description="Precision counter-rotating reticle spinner available standalone across sm/md/lg scales or as a container loading veil."
      code={`<Spin size="md" />
<Spin spinning={spinning} tip="SYNCHRONIZING STATE">
  <Card title="Telemetry Panel">...</Card>
</Spin>`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        <div className="flex items-center justify-around rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-6">
          <div className="flex flex-col items-center gap-2">
            <Spin size="sm" />
            <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">SM</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Spin size="md" />
            <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">MD</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Spin size="lg" />
            <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">LG</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <Switch checked={spinning} onChange={setSpinning} />
            <span className="text-xs text-[var(--sam-text-secondary)]">
              Overlay Spinner: {spinning ? "Active" : "Idle"}
            </span>
          </div>
          <Spin spinning={spinning} tip="FETCHING CLUSTER TOPOLOGY">
            <Card title="Regional Routing Matrix" size="sm">
              <p className="text-xs text-[var(--sam-text-secondary)]">
                Edge ingress latency: 14ms · Active failovers: 0 · Primary region: us-east-1.
              </p>
            </Card>
          </Spin>
        </div>
      </div>
    </SpecimenBlock>
  );
}

function WatermarkSpecimen() {
  const [text, setText] = useState("CONFIDENTIAL // INTERNAL");

  return (
    <SpecimenBlock
      id="watermark"
      index="66"
      name="Watermark"
      category="FEEDBACK"
      motionTag="Theme-reactive repeating diagonal canvas"
      description="Non-intrusive tiled canvas watermark that automatically adapts its stroke luminance between Clinical Light and Obsidian Dark polarities."
      code={`<Watermark content={["CONFIDENTIAL", "AUDIT COPY"]}>
  <div className="h-44 p-6">Sensitive financial report...</div>
</Watermark>`}
    >
      <div className="space-y-4">
        <div className="max-w-sm space-y-1.5">
          <label className="block sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
            Watermark Label
          </label>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter watermark text..."
          />
        </div>

        <Watermark
          content={[text || "SAMARITAN UI", "DO NOT DISTRIBUTE"]}
          className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)]"
        >
          <div className="p-6 min-h-[168px] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[var(--sam-accent-text)]" />
                <span className="sam-font-display text-sm font-semibold uppercase tracking-[0.08em]">
                  Q4 Enterprise Security Audit Summary
                </span>
              </div>
              <p className="text-xs text-[var(--sam-text-secondary)] mt-2 max-w-xl leading-relaxed">
                This protected canvas region demonstrates automatic watermark legibility across light and dark modes while preserving full pointer interactivity for underlying document controls.
              </p>
            </div>
            <div className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)] pt-4">
              DOCUMENT ID: SEC-2026-Q4 · CLASSIFICATION: RESTRICTED
            </div>
          </div>
        </Watermark>
      </div>
    </SpecimenBlock>
  );
}

export function FeedbackDemos({ visibleIds }: DemoSectionProps) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);
  return (
    <div className="space-y-6">
      {show("modal") && <ModalSpecimen />}
      {show("drawer") && <DrawerSpecimen />}
      {show("message") && <MessageSpecimen />}
      {show("notification") && <NotificationSpecimen />}
      {show("alert") && <AlertSpecimen />}
      {show("popconfirm") && <PopconfirmSpecimen />}
      {show("progress") && <ProgressSpecimen />}
      {show("result") && <ResultSpecimen />}
      {show("skeleton") && <SkeletonSpecimen />}
      {show("spin") && <SpinSpecimen />}
      {show("watermark") && <WatermarkSpecimen />}
    </div>
  );
}

/* ============================================================================
 * 07 // SIGNATURE MOTION
 * ============================================================================ */

function SamaritanVoiceSpecimen() {
  const [voiceKey, setVoiceKey] = useState(0);
  const [scriptIdx, setScriptIdx] = useState(0);
  const [revealed, setRevealed] = useState(true);
  const [scrambleKey, setScrambleKey] = useState(0);

  const scripts = [
    "ALL SYSTEMS OPERATIONAL. ZERO REGRESSIONS DETECTED.",
    "CONVERGENCE COMPLETE. READY FOR GLOBAL DEPLOYMENT.",
    "PRECISION MOTION AT 120FPS. BUILT FOR REAL PRODUCTS.",
  ];

  return (
    <SpecimenBlock
      id="samaritan-voice"
      index="67"
      name="SamaritanVoice & Motion Primitives"
      category="SIGNATURE MOTION"
      motionTag="RSVP word cadence · ApertureReveal · ScrambleText"
      description="Optional brand-signature motion primitives: word-by-word RSVP SamaritanVoice display, geometric ApertureReveal panels, and monospace ScrambleText decoding."
      code={`<SamaritanVoice script="ALL SYSTEMS OPERATIONAL." autoPlay size="md" />
<ApertureReveal active={revealed} withRazorLine>...</ApertureReveal>
<ScrambleText text="RELEASE V2.4.0 VERIFIED" />`}
    >
      <div className="space-y-5">
        <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="sam-font-telemetry text-[10px] uppercase tracking-[0.12em] text-[var(--sam-text-tertiary)]">
              SAMARITAN VOICE // RSVP CADENCE
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                icon={<Play className="w-3 h-3" />}
                variant="primary"
                onClick={() => setVoiceKey((k) => k + 1)}
              >
                Replay Cadence
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setScriptIdx((i) => (i + 1) % scripts.length);
                  setVoiceKey((k) => k + 1);
                }}
              >
                Next Script
              </Button>
            </div>
          </div>

          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] min-h-[120px] flex items-center justify-center p-4">
            <SamaritanVoice
              key={`${scriptIdx}-${voiceKey}`}
              script={scripts[scriptIdx]}
              autoPlay
              loop={false}
              size="md"
              showTranscript
              idleLabel="STANDBY"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
                APERTURE REVEAL
              </span>
              <Button size="sm" onClick={() => setRevealed((r) => !r)}>
                {revealed ? "Collapse" : "Reveal"}
              </Button>
            </div>
            <ApertureReveal active={revealed} withRazorLine>
              <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-3.5 text-xs text-[var(--sam-text-secondary)]">
                <div className="flex items-center gap-2 text-[var(--sam-text-primary)] font-medium mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--sam-success)]" />
                  <span>GPU Clip-Path Expansion</span>
                </div>
                Reveals contextual panels with a surgical crimson razor line at 0.5× cadence.
              </div>
            </ApertureReveal>
          </div>

          <div className="rounded-[var(--sam-radius-md)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="sam-font-telemetry text-[10px] uppercase text-[var(--sam-text-tertiary)]">
                SCRAMBLE TEXT
              </span>
              <Button
                size="sm"
                icon={<Sparkles className="w-3 h-3" />}
                onClick={() => setScrambleKey((k) => k + 1)}
              >
                Decode Again
              </Button>
            </div>
            <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-surface)] p-4">
              <ScrambleText
                key={scrambleKey}
                text="DEPLOYMENT SHA-256 VERIFIED // READY"
                cursor="underscore"
                className="sam-font-telemetry text-xs font-semibold text-[var(--sam-text-primary)]"
              />
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--sam-text-tertiary)]">
              <AlertTriangle className="w-3 h-3 text-[var(--sam-accent-text)]" />
              <span>Use sparingly on KPI milestones, headers, or confirmation stamps.</span>
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

export function MotionDemos({ visibleIds }: DemoSectionProps) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);
  return (
    <div className="space-y-6">
      {show("samaritan-voice") && <SamaritanVoiceSpecimen />}
    </div>
  );
}
