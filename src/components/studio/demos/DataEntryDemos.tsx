"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  CreditCard,
  Globe,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  RotateCcw,
  Send,
  Server,
  ShieldCheck,
  Terminal,
  UploadCloud,
} from "lucide-react";
import { SpecimenBlock } from "@/components/studio/CodeSnippet";
import {
  AutoComplete,
  Button,
  Cascader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  DatePicker,
  Form,
  FormItem,
  Input,
  InputNumber,
  Mentions,
  Radio,
  RadioButton,
  RadioGroup,
  RangePicker,
  Rate,
  Segmented,
  Select,
  Slider,
  Switch,
  Tag,
  TimePicker,
  Transfer,
  TreeSelect,
  Upload,
  message,
  useForm,
  type AutoCompleteOption,
  type CascaderOption,
  type MentionOption,
  type RadioValue,
  type SelectOption,
  type SelectRawValue,
  type TransferItem,
  type TreeSelectNode,
  type UploadFile,
} from "@/design-system";

/* ==========================================================================
   SHARED HELPERS
   ========================================================================== */

function FieldLabel({
  children,
  meta,
}: {
  children: React.ReactNode;
  meta?: React.ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
        {children}
      </span>
      {meta !== undefined && (
        <span className="sam-font-telemetry text-[10px] text-[var(--sam-text-tertiary)]">
          {meta}
        </span>
      )}
    </div>
  );
}

function ReadoutBar({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-3 py-2">
      <span className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-tertiary)]">
        {label}
      </span>
      <span className="sam-font-telemetry text-xs text-[var(--sam-text-primary)]">
        {value}
      </span>
    </div>
  );
}

/* ==========================================================================
   18 // INPUT
   ========================================================================== */

function InputSpecimen() {
  const [endpoint, setEndpoint] = useState("api.payments.prod");
  const [apiKey, setApiKey] = useState("sk_live_94b8e2f1a7c3");
  const [searchQuery, setSearchQuery] = useState("invoice-worker");
  const [lastSearch, setLastSearch] = useState("invoice-worker");
  const [searching, setSearching] = useState(false);
  const [notes, setNotes] = useState(
    "Enable zero-downtime canary routing on eu-central-1 before cutting over billing webhooks."
  );
  const [otpCode, setOtpCode] = useState("4829");
  const [otpVerified, setOtpVerified] = useState(false);

  const handleSearch = (val: string) => {
    setSearching(true);
    setLastSearch(val || "(all services)");
    window.setTimeout(() => setSearching(false), 450);
  };

  return (
    <SpecimenBlock
      id="input"
      index="18"
      name="Input"
      category="DATA ENTRY"
      motionTag="150ms focus underline · recessed well"
      description="Text input family covering standard fields, addons, prefix/suffix, clearable triggers, validation statuses, Password visibility toggle, Search bar, auto-sizing TextArea with character count, and 6-digit segmented OTP."
      code={`<Input
  addonBefore="https://"
  addonAfter=".cloud.io"
  allowClear
  value={endpoint}
  onChange={(e) => setEndpoint(e.target.value)}
/>
<Input.Password prefix={<Lock />} value={apiKey} onChange={...} />
<Input.Search enterButton="Query" onSearch={handleSearch} />
<Input.TextArea showCount maxLength={240} autoSize={{ minRows: 2, maxRows: 4 }} />
<Input.OTP length={6} inputMode="numeric" separator={(i) => (i === 2 ? "-" : null)} />`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="ADDONS + CLEAR">Service Hostname</FieldLabel>
            <Input
              addonBefore="https://"
              addonAfter=".cloud.io"
              prefix={<Globe className="w-3.5 h-3.5" />}
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              allowClear
              placeholder="service.region"
            />
          </div>

          <div>
            <FieldLabel meta="VISIBILITY TOGGLE">Signing Secret</FieldLabel>
            <Input.Password
              prefix={<Lock className="w-3.5 h-3.5" />}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              allowClear
              placeholder="Enter signing secret"
            />
          </div>

          <div>
            <FieldLabel meta={`LAST: ${lastSearch}`}>Service Search</FieldLabel>
            <Input.Search
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onSearch={handleSearch}
              loading={searching}
              enterButton="Find"
              allowClear
              placeholder="Search microservices or namespaces..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel meta="ERROR">Quota Limit</FieldLabel>
              <Input
                status="error"
                defaultValue="120,000 RPS"
                placeholder="Max RPS"
              />
            </div>
            <div>
              <FieldLabel meta="WARNING">TLS Expiry</FieldLabel>
              <Input
                status="warning"
                defaultValue="12 days left"
                placeholder="Certificate status"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--sam-border-subtle)]">
          <div>
            <FieldLabel meta="AUTO-SIZE + COUNT">Change Request Summary</FieldLabel>
            <Input.TextArea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              showCount
              maxLength={240}
              allowClear
              autoSize={{ minRows: 3, maxRows: 5 }}
              placeholder="Describe rollout scope and rollback criteria..."
            />
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div>
              <FieldLabel
                meta={otpVerified ? "VERIFIED" : `${otpCode.length}/6 DIGITS`}
              >
                Hardware MFA Verification (OTP)
              </FieldLabel>
              <div className="pt-1">
                <Input.OTP
                  length={6}
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(val) => {
                    setOtpCode(val);
                    if (val.length < 6) setOtpVerified(false);
                  }}
                  onComplete={(val) => {
                    setOtpVerified(true);
                    message.success(`MFA token ${val.slice(0, 3)}-${val.slice(3)} verified`);
                  }}
                  separator={(idx) => (idx === 2 ? "–" : null)}
                />
              </div>
              <p className="mt-2 text-xs text-[var(--sam-text-tertiary)]">
                Supports paste, arrow-key navigation, and backspace step-back. Enter 2 more digits to complete.
              </p>
            </div>
            <ReadoutBar
              label="OTP Buffer"
              value={
                otpCode.length === 6 ? (
                  <span className="text-[var(--sam-success)]">
                    {otpCode.slice(0, 3)}-{otpCode.slice(3)} (LOCKED)
                  </span>
                ) : (
                  otpCode.padEnd(6, "•")
                )
              }
            />
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   19 // INPUT NUMBER
   ========================================================================== */

function InputNumberSpecimen() {
  const [replicas, setReplicas] = useState<number | null>(6);
  const [monthlyBudget, setMonthlyBudget] = useState<number | null>(14500);
  const [canaryRatio, setCanaryRatio] = useState<number | null>(12.5);

  return (
    <SpecimenBlock
      id="input-number"
      index="19"
      name="InputNumber"
      category="DATA ENTRY"
      motionTag="tactile stepper · tabular-nums"
      description="Precision numeric input with tactile minus/plus steppers, Shift+Arrow 10x stepping, clamping bounds, fixed decimal precision, and custom currency formatters."
      code={`<InputNumber min={1} max={64} step={1} value={replicas} onChange={setReplicas} suffix="PODS" />
<InputNumber
  min={0}
  max={100000}
  step={500}
  value={budget}
  onChange={setBudget}
  formatter={(v) => (v != null ? \`$ \${v.toLocaleString("en-US")}\` : "")}
  parser={(s) => s.replace(/\\$\\s?|(,*)/g, "")}
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <FieldLabel meta="MIN 1 · MAX 64">Cluster Replicas</FieldLabel>
            <InputNumber
              min={1}
              max={64}
              step={1}
              value={replicas}
              onChange={setReplicas}
              prefix={<Server className="w-3.5 h-3.5" />}
              suffix="PODS"
            />
          </div>

          <div>
            <FieldLabel meta="STEP 500 · USD">Monthly Compute Cap</FieldLabel>
            <InputNumber
              min={500}
              max={250000}
              step={500}
              value={monthlyBudget}
              onChange={setMonthlyBudget}
              addonBefore="USD"
              formatter={(v) =>
                v != null ? `$ ${v.toLocaleString("en-US")}` : ""
              }
              parser={(s) => s.replace(/\$\s?|(,*)/g, "")}
            />
          </div>

          <div>
            <FieldLabel meta="STEP 0.5 · PRECISION 1">Canary Weight</FieldLabel>
            <InputNumber
              min={0}
              max={100}
              step={0.5}
              precision={1}
              value={canaryRatio}
              onChange={setCanaryRatio}
              suffix="%"
            />
          </div>
        </div>

        <ReadoutBar
          label="Provisioning Estimate"
          value={`${replicas ?? 0} pods · $${(monthlyBudget ?? 0).toLocaleString("en-US")}/mo · ${canaryRatio ?? 0}% canary`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   20 // AUTO COMPLETE
   ========================================================================== */

const SERVICE_SUGGESTIONS: AutoCompleteOption[] = [
  {
    value: "auth-token-issuer",
    label: "auth-token-issuer",
    group: "Core Identity",
    description: "OIDC & short-lived JWT signing service · us-east-1",
  },
  {
    value: "sso-directory-sync",
    label: "sso-directory-sync",
    group: "Core Identity",
    description: "SCIM v2 enterprise identity sync worker",
  },
  {
    value: "billing-invoice-engine",
    label: "billing-invoice-engine",
    group: "Commerce & Ledger",
    description: "Usage metering & PDF invoice generator",
  },
  {
    value: "payments-webhook-relay",
    label: "payments-webhook-relay",
    group: "Commerce & Ledger",
    description: "Idempotent Stripe & ACH event dispatcher",
  },
  {
    value: "edge-rate-limiter",
    label: "edge-rate-limiter",
    group: "Edge Infrastructure",
    description: "Distributed token-bucket ingress filter",
  },
  {
    value: "telemetry-ingest-router",
    label: "telemetry-ingest-router",
    group: "Edge Infrastructure",
    description: "OpenTelemetry trace & metric collector",
  },
];

function AutoCompleteSpecimen() {
  const [query, setQuery] = useState("billing");
  const [selectedDesc, setSelectedDesc] = useState(
    "Usage metering & PDF invoice generator"
  );

  return (
    <SpecimenBlock
      id="auto-complete"
      index="20"
      name="AutoComplete"
      category="DATA ENTRY"
      motionTag="aperture reveal · live highlight"
      description="Live-filtered suggestion combobox with grouped sections, substring match highlighting, full keyboard arrow navigation, and freeform input support."
      code={`<AutoComplete
  options={SERVICE_SUGGESTIONS}
  value={query}
  onChange={setQuery}
  onSelect={(_, opt) => setSelectedDesc(opt.description ?? "")}
  allowClear
  placeholder="Type a service name or capability..."
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="TYPE TO FILTER">Target Service</FieldLabel>
            <AutoComplete
              options={SERVICE_SUGGESTIONS}
              value={query}
              onChange={setQuery}
              onSelect={(_, opt) =>
                setSelectedDesc(opt.description ?? "Custom service target")
              }
              allowClear
              placeholder="Search services (e.g. auth, billing, edge)..."
            />
          </div>

          <div>
            <FieldLabel meta="CUSTOM PREFIX">Workspace Domain</FieldLabel>
            <AutoComplete
              prefix={<Building2 className="w-3.5 h-3.5" />}
              defaultValue="acme-corp.cloud.io"
              allowClear
              placeholder="Enter organization domain..."
              options={[
                { value: "acme-corp.cloud.io", description: "Enterprise · 420 seats" },
                { value: "northstar-fin.cloud.io", description: "Regulated · SOC2 Type II" },
                { value: "helios-labs.cloud.io", description: "Growth · 85 seats" },
                { value: "meridian-logistics.cloud.io", description: "Enterprise · EU residency" },
              ]}
            />
          </div>
        </div>

        <ReadoutBar
          label="Resolved Target"
          value={
            query
              ? `${query} — ${selectedDesc}`
              : "No service filter entered"
          }
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   21 // SELECT
   ========================================================================== */

const INSTANCE_OPTIONS: SelectOption[] = [
  {
    value: "c7g.2xlarge",
    label: "c7g.2xlarge (8 vCPU · 16 GB)",
    group: "Compute Optimized",
    description: "ARM Graviton3 · $0.29/hr",
  },
  {
    value: "c7g.4xlarge",
    label: "c7g.4xlarge (16 vCPU · 32 GB)",
    group: "Compute Optimized",
    description: "ARM Graviton3 · $0.58/hr",
  },
  {
    value: "m7i.2xlarge",
    label: "m7i.2xlarge (8 vCPU · 32 GB)",
    group: "General Purpose",
    description: "Intel Xeon · $0.40/hr",
  },
  {
    value: "r7g.4xlarge",
    label: "r7g.4xlarge (16 vCPU · 128 GB)",
    group: "Memory Optimized",
    description: "High-memory cache tier · $0.85/hr",
  },
  {
    value: "p5.48xlarge",
    label: "p5.48xlarge (8× H100 GPU)",
    group: "Accelerator",
    description: "Quota approval required",
    disabled: true,
  },
];

const REGION_SELECT_OPTIONS: SelectOption[] = [
  { value: "us-east-1", label: "US East · Virginia", group: "Americas", description: "12 ms RTT" },
  { value: "us-west-2", label: "US West · Oregon", group: "Americas", description: "48 ms RTT" },
  { value: "eu-central-1", label: "EU Central · Frankfurt", group: "Europe", description: "89 ms RTT" },
  { value: "eu-west-1", label: "EU West · Dublin", group: "Europe", description: "76 ms RTT" },
  { value: "ap-northeast-1", label: "AP Northeast · Tokyo", group: "Asia-Pacific", description: "112 ms RTT" },
  { value: "ap-southeast-1", label: "AP Southeast · Singapore", group: "Asia-Pacific", description: "134 ms RTT" },
];

function SelectSpecimen() {
  const [instanceType, setInstanceType] = useState<SelectRawValue | undefined>(
    "c7g.2xlarge"
  );
  const [regions, setRegions] = useState<SelectRawValue[]>([
    "us-east-1",
    "eu-central-1",
    "ap-northeast-1",
  ]);

  return (
    <SpecimenBlock
      id="select"
      index="21"
      name="Select"
      category="DATA ENTRY"
      motionTag="aperture reveal · animated tags"
      description="Single, grouped, searchable, and multi-tag dropdown picker with keyboard navigation, overflow counters, disabled option rows, and recessed dark wells."
      code={`<Select
  showSearch
  allowClear
  options={INSTANCE_OPTIONS}
  value={instanceType}
  onChange={(val) => setInstanceType(val)}
/>
<Select
  mode="multiple"
  showSearch
  allowClear
  maxTagCount={3}
  options={REGION_OPTIONS}
  value={regions}
  onChange={(vals) => setRegions(vals)}
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="SINGLE · GROUPED · SEARCHABLE">
              Compute Profile
            </FieldLabel>
            <Select
              showSearch
              allowClear
              prefix={<Server className="w-3.5 h-3.5" />}
              options={INSTANCE_OPTIONS}
              value={instanceType}
              onChange={(val) => setInstanceType(val)}
              placeholder="Select instance class..."
            />
          </div>

          <div>
            <FieldLabel meta={`MULTIPLE · ${regions.length} SELECTED`}>
              Failover Regions
            </FieldLabel>
            <Select
              mode="multiple"
              showSearch
              allowClear
              maxTagCount={3}
              options={REGION_SELECT_OPTIONS}
              value={regions}
              onChange={(vals) => setRegions(vals)}
              placeholder="Assign deployment regions..."
            />
          </div>
        </div>

        <ReadoutBar
          label="Active Placement"
          value={`${instanceType ?? "unassigned"} across [${regions.join(", ") || "none"}]`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   22 // CASCADER
   ========================================================================== */

const CLOUD_TOPOLOGY: CascaderOption[] = [
  {
    value: "americas",
    label: "Americas",
    children: [
      {
        value: "us-east-1",
        label: "US East (Virginia)",
        children: [
          { value: "az-1a", label: "Zone 1A · Primary" },
          { value: "az-1b", label: "Zone 1B · Standby" },
          { value: "az-1c", label: "Zone 1C · Canary" },
        ],
      },
      {
        value: "us-west-2",
        label: "US West (Oregon)",
        children: [
          { value: "az-2a", label: "Zone 2A · Primary" },
          { value: "az-2b", label: "Zone 2B · Analytics" },
        ],
      },
    ],
  },
  {
    value: "europe",
    label: "Europe",
    children: [
      {
        value: "eu-central-1",
        label: "EU Central (Frankfurt)",
        children: [
          { value: "az-fa", label: "Zone FA · GDPR Vault" },
          { value: "az-fb", label: "Zone FB · Edge POP" },
        ],
      },
      {
        value: "eu-west-1",
        label: "EU West (Dublin)",
        children: [
          { value: "az-da", label: "Zone DA · Core Mesh" },
          { value: "az-db", label: "Zone DB · Maintenance", disabled: true },
        ],
      },
    ],
  },
  {
    value: "apac",
    label: "Asia-Pacific",
    children: [
      {
        value: "ap-northeast-1",
        label: "Tokyo",
        children: [
          { value: "az-ta", label: "Zone TA · Low-Latency" },
          { value: "az-tb", label: "Zone TB · Replica" },
        ],
      },
    ],
  },
];

function CascaderSpecimen() {
  const [zonePath, setZonePath] = useState<string[]>([
    "americas",
    "us-east-1",
    "az-1a",
  ]);
  const [hoverPath, setHoverPath] = useState<string[]>([
    "europe",
    "eu-central-1",
  ]);

  return (
    <SpecimenBlock
      id="cascader"
      index="22"
      name="Cascader"
      category="DATA ENTRY"
      motionTag="multi-column slide · breadcrumb"
      description="Multi-level hierarchical drill-down selector supporting click or hover column expansion, partial-branch commit (changeOnSelect), and slash-separated path display."
      code={`<Cascader
  options={CLOUD_TOPOLOGY}
  value={zonePath}
  onChange={(path) => setZonePath(path)}
  placeholder="Select region / availability zone"
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="CLICK DRILL-DOWN">
              Primary Availability Zone
            </FieldLabel>
            <Cascader
              options={CLOUD_TOPOLOGY}
              value={zonePath}
              onChange={(path) => setZonePath(path)}
              prefix={<Globe className="w-3.5 h-3.5" />}
              placeholder="Choose continent / region / zone"
            />
          </div>

          <div>
            <FieldLabel meta="HOVER + CHANGE ON SELECT">
              Data Residency Scope
            </FieldLabel>
            <Cascader
              options={CLOUD_TOPOLOGY}
              value={hoverPath}
              onChange={(path) => setHoverPath(path)}
              expandTrigger="hover"
              changeOnSelect
              placeholder="Hover to expand levels..."
            />
          </div>
        </div>

        <ReadoutBar
          label="Resolved Paths"
          value={`Primary: ${zonePath.join(" / ") || "none"}  ·  Residency: ${hoverPath.join(" / ") || "none"}`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   23 // CHECKBOX
   ========================================================================== */

const RELEASE_GATES = [
  "Unit & Contract Tests",
  "Container CVE Scan",
  "Canary Error Budget",
  "Signed SBOM Provenance",
];

function CheckboxSpecimen() {
  const [checkedGates, setCheckedGates] = useState<Array<string | number>>([
    "Unit & Contract Tests",
    "Container CVE Scan",
    "Signed SBOM Provenance",
  ]);

  const allChecked = checkedGates.length === RELEASE_GATES.length;
  const indeterminate =
    checkedGates.length > 0 && checkedGates.length < RELEASE_GATES.length;

  return (
    <SpecimenBlock
      id="checkbox"
      index="23"
      name="Checkbox"
      category="DATA ENTRY"
      motionTag="SVG pathLength stroke · tactile"
      description="Accessible checkbox with spring-drawn SVG checkmark, tri-state indeterminate bar for parent select-all controls, and horizontal/vertical CheckboxGroup."
      code={`<Checkbox
  checked={allChecked}
  indeterminate={indeterminate}
  onChange={(checked) => setCheckedGates(checked ? RELEASE_GATES : [])}
>
  Select all pre-release gates
</Checkbox>
<CheckboxGroup options={RELEASE_GATES} value={checkedGates} onChange={setCheckedGates} />`}
    >
      <div className="space-y-4">
        <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--sam-border-subtle)] pb-2.5">
            <Checkbox
              checked={allChecked}
              indeterminate={indeterminate}
              onChange={(checked) =>
                setCheckedGates(checked ? [...RELEASE_GATES] : [])
              }
            >
              <span className="font-semibold">
                Arm All Deployment Verification Gates
              </span>
            </Checkbox>
            <Tag color={allChecked ? "success" : "crimson"} variant="outlined">
              {checkedGates.length} / {RELEASE_GATES.length} ACTIVE
            </Tag>
          </div>

          <CheckboxGroup
            options={RELEASE_GATES}
            value={checkedGates}
            onChange={setCheckedGates}
          />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Checkbox defaultChecked>Immutable Audit Log</Checkbox>
          <Checkbox disabled defaultChecked>
            TLS 1.3 Enforced (Locked)
          </Checkbox>
          <Checkbox disabled>Legacy Basic Auth (Deprecated)</Checkbox>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   24 // RADIO
   ========================================================================== */

function RadioSpecimen() {
  const [strategy, setStrategy] = useState<RadioValue>("blue-green");
  const [billingCycle, setBillingCycle] = useState<RadioValue>("annual");
  const [retention, setRetention] = useState<RadioValue>("90d");

  return (
    <SpecimenBlock
      id="radio"
      index="24"
      name="Radio"
      category="DATA ENTRY"
      motionTag="concentric reticle · layoutId shuttle"
      description="Concentric reticle Radio buttons alongside RadioGroup and RadioButton groups in both outline and solid shared-layout sliding highlight styles."
      code={`<RadioGroup value={strategy} onChange={setStrategy}>
  <Radio value="rolling">Rolling Update</Radio>
  <Radio value="blue-green">Blue / Green</Radio>
  <Radio value="canary">Progressive Canary</Radio>
</RadioGroup>
<RadioGroup optionType="button" buttonStyle="solid" value={cycle} onChange={setCycle}>
  <RadioButton value="monthly">Monthly</RadioButton>
  <RadioButton value="annual">Annual (Save 20%)</RadioButton>
</RadioGroup>`}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <FieldLabel meta="CIRCLE RETICLE">Rollout Strategy</FieldLabel>
            <RadioGroup value={strategy} onChange={setStrategy}>
              <Radio value="rolling">Rolling Update</Radio>
              <Radio value="blue-green">Blue / Green</Radio>
              <Radio value="canary">Progressive Canary</Radio>
              <Radio value="recreate" disabled>
                Recreate (Downtime)
              </Radio>
            </RadioGroup>
          </div>

          <div className="space-y-4">
            <div>
              <FieldLabel meta="BUTTON · SOLID">Billing Cadence</FieldLabel>
              <RadioGroup
                optionType="button"
                buttonStyle="solid"
                value={billingCycle}
                onChange={setBillingCycle}
              >
                <RadioButton value="monthly">Monthly</RadioButton>
                <RadioButton value="quarterly">Quarterly</RadioButton>
                <RadioButton value="annual">Annual (-20%)</RadioButton>
              </RadioGroup>
            </div>

            <div>
              <FieldLabel meta="BUTTON · OUTLINE">Log Retention</FieldLabel>
              <RadioGroup
                optionType="button"
                buttonStyle="outline"
                size="sm"
                value={retention}
                onChange={setRetention}
                options={[
                  { label: "14 Days", value: "14d" },
                  { label: "30 Days", value: "30d" },
                  { label: "90 Days", value: "90d" },
                  { label: "365 Days", value: "365d" },
                ]}
              />
            </div>
          </div>
        </div>

        <ReadoutBar
          label="Policy Selection"
          value={`strategy=${String(strategy)} · billing=${String(billingCycle)} · retention=${String(retention)}`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   25 // SWITCH
   ========================================================================== */

function SwitchSpecimen() {
  const [autoscaling, setAutoscaling] = useState(true);
  const [wafStrict, setWafStrict] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const toggleMaintenance = (next: boolean) => {
    setSyncing(true);
    window.setTimeout(() => {
      setMaintenanceMode(next);
      setSyncing(false);
    }, 500);
  };

  return (
    <SpecimenBlock
      id="switch"
      index="25"
      name="Switch"
      category="DATA ENTRY"
      motionTag="spring shuttle · machined notch"
      description="Machined rectangular metallic shuttle gliding inside a recessed track with spring physics, inline telemetry labels, small/medium sizes, and async loading indicator."
      code={`<Switch
  checked={autoscaling}
  onChange={setAutoscaling}
  checkedChildren="AUTO"
  unCheckedChildren="FIXED"
/>`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="flex items-center justify-between gap-4 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-3">
          <div>
            <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
              Elastic Horizontal Autoscaling
            </div>
            <div className="text-xs text-[var(--sam-text-tertiary)]">
              Scale replicas automatically above 70% p95 CPU
            </div>
          </div>
          <Switch
            checked={autoscaling}
            onChange={setAutoscaling}
            checkedChildren="AUTO"
            unCheckedChildren="OFF"
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-3">
          <div>
            <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
              Edge WAF Strict Filtering
            </div>
            <div className="text-xs text-[var(--sam-text-tertiary)]">
              Block malformed JSON &amp; anomalous SQL payloads
            </div>
          </div>
          <Switch
            size="sm"
            checked={wafStrict}
            onChange={setWafStrict}
            checkedChildren="ON"
            unCheckedChildren="OFF"
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-3">
          <div>
            <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
              Async Maintenance Drain
            </div>
            <div className="text-xs text-[var(--sam-text-tertiary)]">
              Demonstrates loading spinner during remote state mutation
            </div>
          </div>
          <Switch
            checked={maintenanceMode}
            loading={syncing}
            onChange={toggleMaintenance}
            checkedChildren="DRAIN"
            unCheckedChildren="LIVE"
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] px-4 py-3">
          <div>
            <div className="text-[13px] font-medium text-[var(--sam-text-primary)]">
              FIPS 140-3 Hardware Encryption
            </div>
            <div className="text-xs text-[var(--sam-text-tertiary)]">
              Enforced at organization policy level (disabled)
            </div>
          </div>
          <Switch defaultChecked disabled checkedChildren="ON" />
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   26 // SLIDER
   ========================================================================== */

function SliderSpecimen() {
  const [cpuThreshold, setCpuThreshold] = useState(72);
  const [scaleBounds, setScaleBounds] = useState<[number, number]>([4, 24]);

  return (
    <SpecimenBlock
      id="slider"
      index="26"
      name="Slider"
      category="DATA ENTRY"
      motionTag="pointer-capture · telemetry tip"
      description="Single and dual-thumb range sliders with clickable graduated marks, live floating telemetry tooltips, keyboard stepping, and pointer-capture drag fidelity."
      code={`<Slider
  min={0}
  max={100}
  value={cpuThreshold}
  onChange={setCpuThreshold}
  marks={{ 0: "0%", 50: "50%", 75: "75%", 100: "100%" }}
  tooltip={{ formatter: (v) => \`\${v}% CPU\` }}
/>
<Slider
  range
  min={2}
  max={40}
  step={2}
  value={scaleBounds}
  onChange={setScaleBounds}
/>`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 px-1">
          <div>
            <FieldLabel meta={`${cpuThreshold}% TARGET`}>
              Autoscale Trigger Threshold
            </FieldLabel>
            <Slider
              min={0}
              max={100}
              step={1}
              value={cpuThreshold}
              onChange={setCpuThreshold}
              marks={{
                0: "0%",
                25: "25%",
                50: "50%",
                75: "75%",
                100: "100%",
              }}
              tooltip={{ formatter: (v) => `${v}% CPU` }}
            />
          </div>

          <div>
            <FieldLabel meta={`${scaleBounds[0]} – ${scaleBounds[1]} NODES`}>
              Elastic Replica Window (Range)
            </FieldLabel>
            <Slider
              range
              min={2}
              max={40}
              step={2}
              value={scaleBounds}
              onChange={setScaleBounds}
              marks={{
                2: "2",
                10: "10",
                20: "20",
                30: "30",
                40: "40",
              }}
              tooltip={{ formatter: (v) => `${v} nodes` }}
            />
          </div>
        </div>

        <ReadoutBar
          label="Scaling Policy"
          value={`Scale out at ${cpuThreshold}% CPU · Keep fleet between ${scaleBounds[0]} and ${scaleBounds[1]} nodes`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   27 // RATE
   ========================================================================== */

const SLA_LABELS = [
  "Degraded",
  "Sub-Optimal",
  "Nominal",
  "Resilient",
  "Mission-Critical",
];

function RateSpecimen() {
  const [reliability, setReliability] = useState(4.5);
  const [hoveredVal, setHoveredVal] = useState(0);
  const [diamondScore, setDiamondScore] = useState(4);
  const [starScore, setStarScore] = useState(5);

  const activeScore = hoveredVal || reliability;

  return (
    <SpecimenBlock
      id="rate"
      index="27"
      name="Rate"
      category="DATA ENTRY"
      motionTag="tactile spring · half-clip"
      description="Precision geometric rating control supporting half-step scoring, hover tooltips, keyboard arrows, and triangle, diamond, or star glyphs."
      code={`<Rate
  allowHalf
  glyph="triangle"
  value={reliability}
  onChange={setReliability}
  tooltips={["Degraded", "Sub-Optimal", "Nominal", "Resilient", "Mission-Critical"]}
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
            <FieldLabel meta="TRIANGLE · HALF-STEP">
              Incident Readiness
            </FieldLabel>
            <div className="flex items-center justify-between gap-2 pt-1">
              <Rate
                allowHalf
                glyph="triangle"
                value={reliability}
                onChange={setReliability}
                onHoverChange={setHoveredVal}
                tooltips={SLA_LABELS}
              />
              <span className="sam-font-telemetry text-xs font-semibold text-[var(--sam-accent-text)]">
                {activeScore.toFixed(1)} / 5.0
              </span>
            </div>
          </div>

          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
            <FieldLabel meta="DIAMOND GLYPH">API Ergonomics</FieldLabel>
            <div className="flex items-center justify-between gap-2 pt-1">
              <Rate
                glyph="diamond"
                value={diamondScore}
                onChange={setDiamondScore}
              />
              <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
                {diamondScore} / 5
              </span>
            </div>
          </div>

          <div className="rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4">
            <FieldLabel meta="STAR GLYPH · LG">Documentation Craft</FieldLabel>
            <div className="flex items-center justify-between gap-2 pt-1">
              <Rate
                glyph="star"
                size="sm"
                value={starScore}
                onChange={setStarScore}
              />
              <span className="sam-font-telemetry text-xs text-[var(--sam-text-secondary)]">
                {starScore} / 5
              </span>
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   28 // DATE PICKER
   ========================================================================== */

function DatePickerSpecimen() {
  const [releaseDate, setReleaseDate] = useState("2026-12-10");
  const [auditWindow, setAuditWindow] = useState<[string, string]>([
    "2026-12-04",
    "2026-12-18",
  ]);

  return (
    <SpecimenBlock
      id="date-picker"
      index="28"
      name="DatePicker"
      category="DATA ENTRY"
      motionTag="aperture reveal · ISO UTC math"
      description="SSR-safe ISO DatePicker and dual-pane hover-preview RangePicker with month/year navigation, TODAY shortcut, and disabled-date guardrails."
      code={`<DatePicker value={releaseDate} onChange={setReleaseDate} min="2026-12-01" />
<RangePicker value={auditWindow} onChange={setAuditWindow} />`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="ISO 8601 · MIN 2026-12-01">
              Scheduled Cutover Date
            </FieldLabel>
            <DatePicker
              value={releaseDate}
              onChange={setReleaseDate}
              min="2026-12-01"
              placeholder="YYYY-MM-DD"
            />
          </div>

          <div>
            <FieldLabel meta="DUAL-MONTH RANGE">
              SOC2 Audit Evidence Window
            </FieldLabel>
            <RangePicker
              value={auditWindow}
              onChange={setAuditWindow}
              placeholder={["WINDOW START", "WINDOW END"]}
            />
          </div>
        </div>

        <ReadoutBar
          label="Scheduled Dates"
          value={`Cutover: ${releaseDate || "unset"}  ·  Audit: ${auditWindow[0] || "—"} → ${auditWindow[1] || "—"}`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   29 // TIME PICKER
   ========================================================================== */

function TimePickerSpecimen() {
  const [backupTime, setBackupTime] = useState("02:30:00");
  const [digestTime, setDigestTime] = useState("09:15");

  return (
    <SpecimenBlock
      id="time-picker"
      index="29"
      name="TimePicker"
      category="DATA ENTRY"
      motionTag="aperture reveal · 3-column scroll"
      description="Precision 2- or 3-column scrollable time selector with configurable hour/minute/second steps, keyboard arrow stepping, and instant NOW shortcut."
      code={`<TimePicker value={backupTime} onChange={setBackupTime} minuteStep={5} />
<TimePicker value={digestTime} onChange={setDigestTime} showSeconds={false} minuteStep={15} />`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="HH:MM:SS · 5-MIN STEP">
              Snapshot Window (UTC)
            </FieldLabel>
            <TimePicker
              value={backupTime}
              onChange={setBackupTime}
              minuteStep={5}
              secondStep={10}
            />
          </div>

          <div>
            <FieldLabel meta="HH:MM · 15-MIN STEP">
              Daily Billing Digest
            </FieldLabel>
            <TimePicker
              value={digestTime}
              onChange={setDigestTime}
              showSeconds={false}
              minuteStep={15}
            />
          </div>
        </div>

        <ReadoutBar
          label="Cron Schedule"
          value={`Snapshot at ${backupTime || "--:--:--"} UTC · Digest at ${digestTime || "--:--"} UTC`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   30 // COLOR PICKER
   ========================================================================== */

function ColorPickerSpecimen() {
  const [brandAccent, setBrandAccent] = useState("#E5161B");
  const [statusTint, setStatusTint] = useState("#0284C7");

  return (
    <SpecimenBlock
      id="color-picker"
      index="30"
      name="ColorPicker"
      category="DATA ENTRY"
      motionTag="aperture reveal · swatch spring"
      description="Institutional swatch matrix with custom hex entry, native color fine-tuner pipette, one-click clipboard copy, and compact icon-only mode."
      code={`<ColorPicker value={brandAccent} onChange={setBrandAccent} showText />
<ColorPicker value={statusTint} onChange={setStatusTint} showText={false} />`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-6">
          <div>
            <FieldLabel meta="HEX + SWATCHES">Primary Tenant Accent</FieldLabel>
            <ColorPicker
              value={brandAccent}
              onChange={setBrandAccent}
              showText
            />
          </div>

          <div>
            <FieldLabel meta="COMPACT TRIGGER">Chart Series Accent</FieldLabel>
            <ColorPicker
              value={statusTint}
              onChange={setStatusTint}
              showText={false}
            />
          </div>

          <div className="flex-1 min-w-[200px] rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-3 flex items-center gap-3">
            <span
              className="h-7 w-7 shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)]"
              style={{ backgroundColor: brandAccent }}
            />
            <span
              className="h-7 w-7 shrink-0 rounded-[var(--sam-radius-xs)] border border-[var(--sam-border-strong)]"
              style={{ backgroundColor: statusTint }}
            />
            <div className="min-w-0">
              <div className="sam-font-display text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-tertiary)]">
                Live Theme Preview
              </div>
              <div className="sam-font-telemetry text-xs text-[var(--sam-text-primary)] truncate">
                accent={brandAccent} · series={statusTint}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   31 // MENTIONS
   ========================================================================== */

const TEAM_MENTIONS: MentionOption[] = [
  { value: "elena.chen", label: "Elena Chen", role: "SRE Lead" },
  { value: "marcus.vance", label: "Marcus Vance", role: "Staff Infra" },
  { value: "priya.patel", label: "Priya Patel", role: "Security Eng" },
  { value: "david.kim", label: "David Kim", role: "Release Mgr" },
  { value: "hannah.novak", label: "Hannah Novak", role: "Product Ops" },
];

function MentionsSpecimen() {
  const [comment, setComment] = useState(
    "Assigned canary sign-off to @elena.chen and security review to @priya.patel — type @ to tag another engineer."
  );
  const [lastTagged, setLastTagged] = useState("priya.patel");

  return (
    <SpecimenBlock
      id="mentions"
      index="31"
      name="Mentions"
      category="DATA ENTRY"
      motionTag="aperture reveal · caret trigger"
      description="Caret-aware @ mention textarea opening a filtered candidate popover with role badges, keyboard selection, and automatic cursor restoration."
      code={`<Mentions
  options={TEAM_MENTIONS}
  value={comment}
  onChange={setComment}
  onSelect={(opt) => setLastTagged(opt.value)}
  placeholder="Type @ to mention a reviewer..."
/>`}
    >
      <div className="space-y-4">
        <div>
          <FieldLabel meta="TYPE @ TO OPEN POPOVER">
            Release Review Note
          </FieldLabel>
          <Mentions
            options={TEAM_MENTIONS}
            value={comment}
            onChange={setComment}
            onSelect={(opt) => setLastTagged(opt.value)}
            rows={3}
            placeholder="Type @ to mention a team member..."
          />
        </div>

        <ReadoutBar
          label="Last Mention Inserted"
          value={`@${lastTagged}`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   32 // TRANSFER
   ========================================================================== */

const PERMISSION_SCOPES: TransferItem[] = [
  {
    key: "deployments:read",
    title: "deployments:read",
    description: "Inspect rollout manifests and revision history",
    tag: "READ",
  },
  {
    key: "deployments:write",
    title: "deployments:write",
    description: "Promote releases and trigger rollbacks",
    tag: "WRITE",
  },
  {
    key: "secrets:rotate",
    title: "secrets:rotate",
    description: "Rotate KMS keys and webhook signing tokens",
    tag: "ADMIN",
  },
  {
    key: "billing:read",
    title: "billing:read",
    description: "View invoices, seat allocations, and usage",
    tag: "FINANCE",
  },
  {
    key: "audit:export",
    title: "audit:export",
    description: "Stream immutable audit events to SIEM",
    tag: "COMPLIANCE",
  },
  {
    key: "clusters:scale",
    title: "clusters:scale",
    description: "Adjust node pool quotas across regions",
    tag: "INFRA",
  },
  {
    key: "org:delete",
    title: "org:delete",
    description: "Root owner scope (restricted)",
    tag: "LOCKED",
    disabled: true,
  },
];

function TransferSpecimen() {
  const [assignedScopes, setAssignedScopes] = useState<string[]>([
    "deployments:read",
    "deployments:write",
    "audit:export",
  ]);
  const [lastMove, setLastMove] = useState("Initial policy loaded");

  return (
    <SpecimenBlock
      id="transfer"
      index="32"
      name="Transfer"
      category="DATA ENTRY"
      motionTag="layout spring · dual-panel shuttle"
      description="Searchable dual-panel shuttle selector with select-all checkboxes, disabled item guards, semantic tags, and animated cross-panel transfers."
      code={`<Transfer
  dataSource={PERMISSION_SCOPES}
  targetKeys={assignedScopes}
  onChange={(next) => setAssignedScopes(next)}
  titles={["AVAILABLE SCOPES", "ROLE PERMISSIONS"]}
  showSearch
/>`}
    >
      <div className="space-y-4">
        <Transfer
          dataSource={PERMISSION_SCOPES}
          targetKeys={assignedScopes}
          onChange={(nextKeys, direction, moveKeys) => {
            setAssignedScopes(nextKeys);
            setLastMove(
              `Moved ${moveKeys.length} scope(s) ${direction === "right" ? "→ assigned" : "← revoked"}`
            );
          }}
          titles={["AVAILABLE IAM SCOPES", "GRANTED TO CI RUNNER"]}
          showSearch
          searchPlaceholder="Filter scopes..."
          listHeight={220}
        />

        <ReadoutBar
          label="IAM Policy Delta"
          value={`${assignedScopes.length} granted · ${lastMove}`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   33 // TREE SELECT
   ========================================================================== */

const ORG_TREE_DATA: TreeSelectNode[] = [
  {
    value: "org-platform",
    title: "Platform Engineering",
    children: [
      {
        value: "team-runtime",
        title: "Cloud Runtime & Kubernetes",
        children: [
          { value: "svc-mesh", title: "Service Mesh Proxy" },
          { value: "svc-autoscaler", title: "Elastic Cluster Autoscaler" },
        ],
      },
      {
        value: "team-observability",
        title: "Observability & Telemetry",
        children: [
          { value: "svc-metrics", title: "Prometheus Metrics Pipeline" },
          { value: "svc-tracing", title: "Distributed Trace Collector" },
        ],
      },
    ],
  },
  {
    value: "org-revenue",
    title: "Revenue Systems",
    children: [
      { value: "svc-billing", title: "Usage Metering & Billing" },
      { value: "svc-checkout", title: "Enterprise Checkout API" },
      { value: "svc-legacy-erp", title: "Legacy ERP Connector (Frozen)", disabled: true },
    ],
  },
];

function TreeSelectSpecimen() {
  const [ownerUnit, setOwnerUnit] = useState<string | undefined>("svc-mesh");
  const [alertScopes, setAlertScopes] = useState<string[]>([
    "svc-metrics",
    "svc-billing",
  ]);

  return (
    <SpecimenBlock
      id="tree-select"
      index="33"
      name="TreeSelect"
      category="DATA ENTRY"
      motionTag="aperture reveal · expandable hierarchy"
      description="Expandable hierarchical tree nested inside a searchable single or multi-select combobox with auto-expansion of matching search branches."
      code={`<TreeSelect
  treeData={ORG_TREE_DATA}
  showSearch
  treeDefaultExpandAll
  value={ownerUnit}
  onChange={(val) => setOwnerUnit(val)}
/>
<TreeSelect
  multiple
  showSearch
  treeData={ORG_TREE_DATA}
  value={alertScopes}
  onChange={(vals) => setAlertScopes(vals)}
/>`}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FieldLabel meta="SINGLE · SEARCHABLE">
              Owning Service Node
            </FieldLabel>
            <TreeSelect
              treeData={ORG_TREE_DATA}
              showSearch
              allowClear
              treeDefaultExpandAll
              value={ownerUnit}
              onChange={(val) => setOwnerUnit(val)}
              placeholder="Select owning unit..."
            />
          </div>

          <div>
            <FieldLabel meta={`MULTIPLE · ${alertScopes.length} SCOPES`}>
              PagerDuty Escalation Targets
            </FieldLabel>
            <TreeSelect
              multiple
              showSearch
              allowClear
              treeDefaultExpandAll
              maxTagCount={3}
              treeData={ORG_TREE_DATA}
              value={alertScopes}
              onChange={(vals) => setAlertScopes(vals)}
              placeholder="Select alert routes..."
            />
          </div>
        </div>

        <ReadoutBar
          label="Ownership Mapping"
          value={`Owner: ${ownerUnit ?? "unassigned"} · Alert targets: [${alertScopes.join(", ") || "none"}]`}
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   34 // UPLOAD
   ========================================================================== */

const INITIAL_UPLOAD_FILES: UploadFile[] = [
  {
    uid: "art-1",
    name: "gateway-helm-v4.2.0.tgz",
    size: 482_910,
    status: "done",
    percent: 100,
  },
  {
    uid: "art-2",
    name: "tls-wildcard-2027.pem",
    size: 8_420,
    status: "done",
    percent: 100,
  },
  {
    uid: "art-3",
    name: "migration-042-corrupt.sql",
    size: 24_110,
    status: "error",
    error: "Checksum mismatch — re-export artifact",
  },
];

function UploadSpecimen() {
  const [fileList, setFileList] = useState<UploadFile[]>(INITIAL_UPLOAD_FILES);
  const [sampleSeq, setSampleSeq] = useState(4);

  const simulateArtifactUpload = () => {
    const uid = `sim-${sampleSeq}`;
    const name = `release-sbom-rev${sampleSeq}.json`;
    setSampleSeq((n) => n + 1);
    setFileList((prev) => [
      ...prev,
      { uid, name, size: 64_800, status: "uploading", percent: 25 },
    ]);
    window.setTimeout(() => {
      setFileList((prev) =>
        prev.map((f) => (f.uid === uid ? { ...f, percent: 72 } : f))
      );
    }, 260);
    window.setTimeout(() => {
      setFileList((prev) =>
        prev.map((f) =>
          f.uid === uid ? { ...f, percent: 100, status: "done" } : f
        )
      );
      message.success(`Uploaded ${name}`);
    }, 620);
  };

  return (
    <SpecimenBlock
      id="upload"
      index="34"
      name="Upload"
      category="DATA ENTRY"
      motionTag="hatched dragger · shimmer progress"
      description="Diagonal-hatched drag-and-drop upload bay and compact button uploader with animated progress bars, status icons, file size telemetry, and row removal."
      code={`<Upload
  dragger
  multiple
  accept=".tgz,.json,.yaml,.pem,.sql"
  fileList={fileList}
  onChange={setFileList}
  hint="DROP RELEASE ARTIFACTS OR CLICK TO BROWSE"
/>`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--sam-text-secondary)]">
            Release Artifact Bay ({fileList.length} files)
          </span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="default"
              icon={<UploadCloud className="w-3.5 h-3.5" />}
              onClick={simulateArtifactUpload}
            >
              Simulate Sample Upload
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={() => setFileList(INITIAL_UPLOAD_FILES)}
            >
              Reset List
            </Button>
          </div>
        </div>

        <Upload
          dragger
          multiple
          accept=".tgz,.json,.yaml,.yml,.pem,.sql,.txt"
          fileList={fileList}
          onChange={setFileList}
          hint="DROP HELM CHARTS, SBOM JSON, OR TLS BUNDLES — CLICK TO BROWSE"
        />
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   35 // FORM
   ========================================================================== */

type ProvisionFormValues = {
  serviceName: string;
  ownerEmail: string;
  environment: string;
  autoRollback: boolean;
  confirmPolicy: boolean;
};

const ENV_OPTIONS: SelectOption[] = [
  { value: "staging", label: "Staging · Shared Cluster", description: "Auto-deploys on merge" },
  { value: "canary", label: "Production Canary (10%)", description: "Synthetic probe gated" },
  { value: "production", label: "Production Global", description: "Requires dual sign-off" },
];

function FormSpecimen() {
  const [form] = useForm<ProvisionFormValues>();
  const [layout, setLayout] = useState<"vertical" | "horizontal">("vertical");
  const [submitted, setSubmitted] = useState<ProvisionFormValues | null>(null);

  const initialValues = useMemo<Partial<ProvisionFormValues>>(
    () => ({
      serviceName: "checkout-ledger-api",
      ownerEmail: "sre-platform@acme.io",
      environment: "canary",
      autoRollback: true,
      confirmPolicy: false,
    }),
    []
  );

  return (
    <SpecimenBlock
      id="form"
      index="35"
      name="Form"
      category="DATA ENTRY"
      motionTag="useForm store · animated errors"
      description="Complete Ant-Design-ergonomic Form & useForm engine with synchronous/async validation rules, animated inline error reveals, layout switching, and clean reset."
      code={`const [form] = useForm<ProvisionFormValues>();
<Form form={form} initialValues={initialValues} onFinish={handleFinish}>
  <FormItem name="serviceName" label="Service Name" rules={[{ required: true }, { min: 4 }]}>
    <Input placeholder="e.g. billing-gateway" />
  </FormItem>
  <FormItem name="ownerEmail" label="On-Call Email" rules={[{ required: true }, { pattern: /@/ }]}>
    <Input prefix={<Mail />} />
  </FormItem>
  <FormItem name="autoRollback" label="Auto-Rollback" valuePropName="checked">
    <Switch checkedChildren="ON" unCheckedChildren="OFF" />
  </FormItem>
  <Button type="submit" variant="primary">Create Provisioning Plan</Button>
</Form>`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--sam-border-subtle)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--sam-accent-text)]" />
            <span className="sam-font-display text-xs font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-primary)]">
              Service Provisioning Request
            </span>
          </div>
          <Segmented
            size="sm"
            value={layout}
            onChange={(val) => setLayout(val as "vertical" | "horizontal")}
            options={[
              { label: "Vertical", value: "vertical" },
              { label: "Horizontal", value: "horizontal" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7">
            <Form<ProvisionFormValues>
              form={form}
              layout={layout}
              labelWidth={148}
              initialValues={initialValues}
              onFinish={(values) => {
                setSubmitted(values);
                message.success({
                  title: "PROVISIONING VALIDATED",
                  content: `Queued ${values.serviceName} for ${values.environment.toUpperCase()}.`,
                });
              }}
              onFinishFailed={({ errorFields }) => {
                message.error(
                  `Please resolve ${errorFields.length} validation error(s) before submitting.`
                );
              }}
            >
              <FormItem
                name="serviceName"
                label="Service Identifier"
                help="Lowercase alphanumeric slug with hyphens (min 4 chars)."
                rules={[
                  { required: true, message: "Service identifier is required" },
                  { min: 4, message: "Must be at least 4 characters" },
                  {
                    pattern: /^[a-z0-9-]+$/,
                    message: "Use lowercase letters, numbers, and hyphens only",
                  },
                ]}
              >
                <Input
                  prefix={<Terminal className="w-3.5 h-3.5" />}
                  placeholder="checkout-ledger-api"
                  allowClear
                />
              </FormItem>

              <FormItem
                name="ownerEmail"
                label="On-Call Contact"
                rules={[
                  { required: true, message: "On-call email is required" },
                  {
                    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid corporate email address",
                  },
                ]}
              >
                <Input
                  prefix={<Mail className="w-3.5 h-3.5" />}
                  placeholder="team@company.io"
                />
              </FormItem>

              <FormItem
                name="environment"
                label="Target Environment"
                rules={[
                  { required: true, message: "Select a deployment environment" },
                ]}
              >
                <Select
                  options={ENV_OPTIONS}
                  placeholder="Select target cluster..."
                />
              </FormItem>

              <FormItem
                name="autoRollback"
                label="Auto-Rollback"
                valuePropName="checked"
                help="Revert traffic automatically if 5xx error rate exceeds 0.5%."
              >
                <Switch checkedChildren="ARMED" unCheckedChildren="OFF" />
              </FormItem>

              <FormItem
                name="confirmPolicy"
                label="Compliance Gate"
                valuePropName="checked"
                rules={[
                  {
                    required: true,
                    message:
                      "Confirm change-management policy before provisioning",
                  },
                ]}
              >
                <Checkbox>
                  I verify this service complies with SOC2 encryption &amp; IAM policies
                </Checkbox>
              </FormItem>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  icon={<Send className="w-3.5 h-3.5" />}
                >
                  Validate &amp; Submit
                </Button>
                <Button
                  type="button"
                  variant="default"
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                  onClick={() => {
                    form.resetFields();
                    setSubmitted(null);
                  }}
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  icon={<KeyRound className="w-3.5 h-3.5" />}
                  onClick={() => {
                    form.setFieldsValue({
                      serviceName: "Bad Name!",
                      ownerEmail: "invalid-email",
                      confirmPolicy: false,
                    });
                    void form.validateFields();
                  }}
                >
                  Test Errors
                </Button>
              </div>
            </Form>
          </div>

          <div className="lg:col-span-5 rounded-[var(--sam-radius-sm)] border border-[var(--sam-border)] bg-[var(--sam-bg-subtle)] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="sam-font-display text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--sam-text-secondary)] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[var(--sam-accent-text)]" />
                Validated Payload
              </span>
              <Tag color={submitted ? "success" : "default"} variant="outlined">
                {submitted ? "SUBMITTED" : "AWAITING SUBMIT"}
              </Tag>
            </div>
            <pre className="rounded-[var(--sam-radius-xs)] border border-[var(--sam-border)] bg-[var(--sam-bg-input)] p-3 sam-font-telemetry text-[11px] leading-relaxed text-[var(--sam-text-primary)] overflow-x-auto m-0">
              {JSON.stringify(
                submitted ?? {
                  hint: "Check the Compliance Gate and click Validate & Submit to inspect validated form values.",
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </div>
    </SpecimenBlock>
  );
}

/* ==========================================================================
   EXPORTED SECTION COMPONENT
   ========================================================================== */

export function DataEntryDemos({ visibleIds }: { visibleIds?: Set<string> }) {
  const show = (id: string) => !visibleIds || visibleIds.has(id);

  return (
    <div className="space-y-6">
      {show("input") && <InputSpecimen />}
      {show("input-number") && <InputNumberSpecimen />}
      {show("auto-complete") && <AutoCompleteSpecimen />}
      {show("select") && <SelectSpecimen />}
      {show("cascader") && <CascaderSpecimen />}
      {show("checkbox") && <CheckboxSpecimen />}
      {show("radio") && <RadioSpecimen />}
      {show("switch") && <SwitchSpecimen />}
      {show("slider") && <SliderSpecimen />}
      {show("rate") && <RateSpecimen />}
      {show("date-picker") && <DatePickerSpecimen />}
      {show("time-picker") && <TimePickerSpecimen />}
      {show("color-picker") && <ColorPickerSpecimen />}
      {show("mentions") && <MentionsSpecimen />}
      {show("transfer") && <TransferSpecimen />}
      {show("tree-select") && <TreeSelectSpecimen />}
      {show("upload") && <UploadSpecimen />}
      {show("form") && <FormSpecimen />}
    </div>
  );
}
