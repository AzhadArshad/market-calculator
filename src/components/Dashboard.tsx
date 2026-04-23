"use client";

import { useState, useRef } from "react";

interface CostItem {
  id: number;
  label: string;
  amount: string;
}

interface Results {
  customers: number;
  revenue: number;
  totalCosts: number;
  net: number;
  costs: CostItem[];
}

let nextId = 2;

function fmt(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return "$" + (n / 1_000_000).toFixed(2) + "M";
  if (abs >= 1_000) return "$" + (n / 1_000).toFixed(1) + "K";
  return "$" + n.toFixed(2);
}

function fmtNum(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function Dashboard() {
  const [marketPop, setMarketPop] = useState("");
  const [marketCapture, setMarketCapture] = useState("");
  const [avgOrder, setAvgOrder] = useState("");
  const [ordersPm, setOrdersPm] = useState("");
  const [costs, setCosts] = useState<CostItem[]>([{ id: 1, label: "", amount: "" }]);
  const [results, setResults] = useState<Results | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  function addCost() {
    setCosts((prev) => [...prev, { id: nextId++, label: "", amount: "" }]);
  }

  function removeCost(id: number) {
    setCosts((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  }

  function updateCost(id: number, field: "label" | "amount", val: string) {
    setCosts((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: val } : c)));
  }

  function calculate() {
    const pop = parseFloat(marketPop) || 0;
    const cap = parseFloat(marketCapture) || 0;
    const order = parseFloat(avgOrder) || 0;
    const opm = parseFloat(ordersPm) || 0;

    const customers = pop * (cap / 100);
    const revenue = customers * order * opm;
    const totalCosts = costs.reduce((s, c) => s + (parseFloat(c.amount) || 0), 0);
    const net = revenue - totalCosts;

    setResults({ customers, revenue, totalCosts, net, costs: [...costs] });
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  const isProfit = results ? results.net >= 0 : true;

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: "48px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 44 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: "rgba(91,110,245,0.14)", border: "1px solid rgba(91,110,245,0.3)",
          color: "#818cf8", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
          textTransform: "uppercase", padding: "4px 14px", borderRadius: 999, marginBottom: 16
        }}>
          ⚡ Unit Economics
        </div>
        <h1 style={{
          fontSize: "clamp(30px, 4.5vw, 48px)", fontWeight: 800,
          letterSpacing: "-0.035em", lineHeight: 1.08, marginBottom: 10,
          background: "linear-gradient(135deg, #e2e8f0 25%, #818cf8 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}>
          Market Calculator
        </h1>
        <p style={{ color: "#64748b", fontSize: 15 }}>
          Model your market opportunity and project revenue, profit, or burn.
        </p>
      </div>

      {/* Input Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20, marginBottom: 20 }}>
        {/* Market Inputs */}
        <Card title="Market Inputs">
          <Field label="Total Market Population">
            <NumberInput prefix="#" value={marketPop} onChange={setMarketPop} placeholder="e.g. 500 000" />
          </Field>
          <Field label="Market Capture (%)">
            <NumberInput prefix="%" value={marketCapture} onChange={setMarketCapture} placeholder="e.g. 5" step="0.1" max="100" />
          </Field>
        </Card>

        {/* Revenue Inputs */}
        <Card title="Revenue Inputs">
          <Field label="Average Order Value">
            <NumberInput prefix="$" value={avgOrder} onChange={setAvgOrder} placeholder="e.g. 120" step="0.01" />
          </Field>
          <Field label="Orders per Customer / Month">
            <NumberInput prefix="#" value={ordersPm} onChange={setOrdersPm} placeholder="e.g. 2" step="0.1" />
          </Field>
        </Card>
      </div>

      {/* Operations Costs */}
      <Card title="Operations Costs" fullWidth>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
          {costs.map((c) => (
            <div key={c.id} style={{ display: "grid", gridTemplateColumns: "1fr 160px 36px", gap: 10, alignItems: "center" }}>
              <input
                type="text"
                value={c.label}
                onChange={(e) => updateCost(c.id, "label", e.target.value)}
                placeholder="Cost label (e.g. Salaries)"
                style={textInputStyle}
              />
              <div style={{ position: "relative" }}>
                <span style={prefixStyle}>$</span>
                <input
                  type="number"
                  value={c.amount}
                  onChange={(e) => updateCost(c.id, "amount", e.target.value)}
                  placeholder="Amount / mo"
                  min="0"
                  step="0.01"
                  style={{ ...numInputStyle, paddingLeft: 28 }}
                />
              </div>
              <button onClick={() => removeCost(c.id)} style={removeBtnStyle} title="Remove">×</button>
            </div>
          ))}
        </div>
        <button onClick={addCost} style={addBtnStyle}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Add Cost Item
        </button>
      </Card>

      {/* Calculate Button */}
      <div style={{ margin: "20px 0" }}>
        <button onClick={calculate} style={calcBtnStyle}>
          Calculate Metrics →
        </button>
      </div>

      {/* Results */}
      {results && (
        <div ref={resultsRef} style={{ animation: "fadeUp 0.4s ease both" }}>
          <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }`}</style>

          <div style={{ marginBottom: 12, ...sectionLabelStyle }}>
            <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "var(--green)", marginRight: 8 }} />
            Projected Metrics
          </div>

          {/* Metric Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 20 }}>
            <MetricCard
              label="Monthly Revenue"
              value={fmt(results.revenue)}
              sub={`${fmtNum(results.customers)} customers captured`}
              accentColor="linear-gradient(90deg,#5b6ef5,#7c3aed)"
              valueColor="#818cf8"
            />
            <MetricCard
              label={isProfit ? "Net Profit" : "Net Loss"}
              value={fmt(Math.abs(results.net))}
              sub={isProfit ? "After all ops costs" : "Exceeds revenue"}
              accentColor={isProfit ? "linear-gradient(90deg,#10b981,#34d399)" : "linear-gradient(90deg,#ef4444,#f97316)"}
              valueColor={isProfit ? "var(--green)" : "var(--red)"}
            />
            <MetricCard
              label="Monthly Burn"
              value={fmt(results.totalCosts)}
              sub={`${results.costs.filter(c => parseFloat(c.amount) > 0).length} cost items`}
              accentColor="linear-gradient(90deg,#ef4444,#f97316)"
              valueColor="var(--red)"
            />
          </div>

          {/* Cost Breakdown */}
          <div style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 16, padding: "20px 24px" }}>
            <div style={{ ...sectionLabelStyle, marginBottom: 14 }}>Cost Breakdown</div>
            {results.costs.map((c, i) => (
              <div key={i} style={breakdownRowStyle}>
                <span style={{ color: "#94a3b8" }}>{c.label || "Unnamed"}</span>
                <span style={{ color: "var(--red)", fontWeight: 600 }}>−{fmt(parseFloat(c.amount) || 0)}</span>
              </div>
            ))}
            <div style={{ height: 1, background: "var(--border)", margin: "10px 0" }} />
            <div style={{ ...breakdownRowStyle, fontWeight: 600 }}>
              <span>Total Monthly Costs</span>
              <span style={{ color: "var(--amber)", fontSize: 15 }}>{fmt(results.totalCosts)}</span>
            </div>
          </div>

          {/* Formula Note */}
          <div style={{
            marginTop: 16, padding: "12px 16px",
            background: "rgba(91,110,245,0.07)", border: "1px solid rgba(91,110,245,0.15)",
            borderRadius: 10, fontSize: 12, color: "#64748b", lineHeight: 1.8
          }}>
            <span style={{ color: "#818cf8", fontWeight: 600 }}>Revenue</span> = Captured Customers × Avg Order × Orders/Month &nbsp;|&nbsp;
            <span style={{ color: "#818cf8", fontWeight: 600 }}>Profit / Burn</span> = Revenue − Total Ops Costs &nbsp;|&nbsp;
            <span style={{ color: "#818cf8", fontWeight: 600 }}>Customers</span> = Market Pop × Capture %
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Sub-components ── */

function Card({ title, children, fullWidth }: { title: string; children: React.ReactNode; fullWidth?: boolean }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 16, padding: 24,
      ...(fullWidth ? { gridColumn: "1 / -1" } : {}),
    }}>
      <div style={sectionLabelStyle}>{title}</div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "#94a3b8", marginBottom: 8 }}>{label}</label>
      {children}
    </div>
  );
}

function NumberInput({ prefix, value, onChange, placeholder, step, max }: {
  prefix: string; value: string; onChange: (v: string) => void;
  placeholder?: string; step?: string; max?: string;
}) {
  return (
    <div style={{ position: "relative" }}>
      <span style={prefixStyle}>{prefix}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min="0"
        step={step}
        max={max}
        style={{ ...numInputStyle, paddingLeft: 30 }}
      />
    </div>
  );
}

function MetricCard({ label, value, sub, accentColor, valueColor }: {
  label: string; value: string; sub: string; accentColor: string; valueColor: string;
}) {
  return (
    <div style={{
      background: "var(--surface2)", border: "1px solid var(--border)",
      borderRadius: 16, padding: "24px 20px", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: accentColor }} />
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#64748b", marginBottom: 14 }}>{label}</div>
      <div style={{ fontSize: "clamp(24px, 3vw, 34px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 8, color: valueColor }}>{value}</div>
      <div style={{ fontSize: 12, color: "#64748b" }}>{sub}</div>
    </div>
  );
}

/* ── Shared styles ── */

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, letterSpacing: "0.1em",
  textTransform: "uppercase", color: "#64748b", marginBottom: 18,
  display: "flex", alignItems: "center", gap: 8,
};

const numInputStyle: React.CSSProperties = {
  width: "100%", background: "var(--surface2)", border: "1px solid var(--border)",
  borderRadius: 10, color: "#e2e8f0", fontSize: 15, fontWeight: 500,
  padding: "11px 12px", outline: "none", transition: "border-color 0.2s",
};

const textInputStyle: React.CSSProperties = {
  width: "100%", background: "var(--surface2)", border: "1px solid var(--border)",
  borderRadius: 10, color: "#e2e8f0", fontSize: 14,
  padding: "10px 12px", outline: "none",
};

const prefixStyle: React.CSSProperties = {
  position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
  color: "#64748b", fontSize: 14, pointerEvents: "none",
};

const removeBtnStyle: React.CSSProperties = {
  background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
  color: "#ef4444", borderRadius: 8, width: 36, height: 36,
  display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", fontSize: 20, lineHeight: 1,
};

const addBtnStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 8,
  background: "rgba(91,110,245,0.1)", border: "1px dashed rgba(91,110,245,0.35)",
  color: "#818cf8", borderRadius: 10, padding: "10px 16px",
  fontSize: 13, fontWeight: 500, cursor: "pointer", width: "100%",
};

const calcBtnStyle: React.CSSProperties = {
  width: "100%", padding: "16px",
  background: "linear-gradient(135deg, #5b6ef5, #7c3aed)",
  border: "none", borderRadius: 10, color: "#fff",
  fontSize: 15, fontWeight: 700, letterSpacing: "0.02em",
  cursor: "pointer",
};

const breakdownRowStyle: React.CSSProperties = {
  display: "flex", justifyContent: "space-between", alignItems: "center",
  padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 14,
};
