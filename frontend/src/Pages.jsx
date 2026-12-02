import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import {
  DollarSign,
  Package,
  Receipt,
  Layers,
  Target,
  Info,
  Award,
  AlertTriangle,
  TrendingUp,
  Store,
  Sparkles,
} from "lucide-react";

const COLORS = ["#d48c4e", "#e9b37c", "#8fb996", "#7aa6c2", "#c86d5b", "#b695c0", "#d9a05b", "#92b4a7", "#a88267"];

const SEGMENT_COLORS = {
  "Hero Product": "#d48c4e",
  "Premium / Niche": "#8fb996",
  "Volume Driven": "#7aa6c2",
  "Low Impact": "#c86d5b",
};

const fmtCurrency = (v) =>
  `$${Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const fmtInt = (v) => Number(v || 0).toLocaleString("en-US");

function segmentBadgeClass(segment) {
  if (segment === "Hero Product") return "tag tag-hero";
  if (segment === "Premium / Niche") return "tag tag-premium";
  if (segment === "Volume Driven") return "tag tag-volume";
  return "tag tag-low";
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      style={{
        background: "#140e0b",
        border: "1px solid rgba(212, 140, 78, 0.45)",
        borderRadius: 10,
        padding: "10px 13px",
        color: "#f6efe7",
        fontSize: "0.82rem",
        boxShadow: "0 12px 28px rgba(0,0,0,0.55)",
      }}
    >
      {label && <div style={{ fontWeight: 600, marginBottom: 4, color: "#e9b37c" }}>{label}</div>}
      {payload.map((entry, idx) => {
        const name = entry.name || entry.dataKey;
        const val = entry.value;
        const isMoney = /revenue|aov|price|avg_order_value/i.test(String(name));
        const isPct = /share|pct|cumulative|score/i.test(String(name));
        const formatted = isMoney
          ? fmtCurrency(val)
          : isPct
          ? `${Number(val).toFixed(2)}%`
          : fmtInt(val);
        return (
          <div key={idx} style={{ display: "flex", justifyContent: "space-between", gap: 14 }}>
            <span style={{ color: "#b8a695" }}>{name}:</span>
            <span className="mono" style={{ fontWeight: 600 }}>
              {formatted}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon }) {
  return (
    <div className="kpi-card">
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon">
          <Icon size={17} />
        </span>
      </div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

function EmptyState({ message = "No matching records for the selected filters." }) {
  return (
    <div className="card" style={{ textAlign: "center", padding: "48px 20px", color: "#b8a695" }}>
      <p>{message}</p>
    </div>
  );
}

/* =========================================================================
   1. OVERVIEW PAGE
   ========================================================================= */
export function OverviewPage({ data, topN }) {
  if (!data || !data.kpis) return <EmptyState />;
  const { kpis, top_products, categories, locations, segments, key_insights } = data;

  return (
    <div>
      <div className="kpi-grid">
        <KpiCard
          label="Total Revenue"
          value={fmtCurrency(kpis.total_revenue)}
          sub={`Avg Order Value: ${fmtCurrency(kpis.avg_order_value)}`}
          icon={DollarSign}
        />
        <KpiCard
          label="Units Sold"
          value={fmtInt(kpis.total_units)}
          sub="Total quantity across orders"
          icon={Package}
        />
        <KpiCard
          label="Transactions"
          value={fmtInt(kpis.total_transactions)}
          sub="Calendar year 2025"
          icon={Receipt}
        />
        <KpiCard
          label="Active Products"
          value={fmtInt(kpis.num_products)}
          sub="Unique SKUs in selection"
          icon={Layers}
        />
        <KpiCard
          label="Top-10 Concentration"
          value={`${kpis.top_10_concentration_pct}%`}
          sub={`${kpis.products_for_80_pct} products drive 80% revenue`}
          icon={Target}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top {topN} Products by Revenue</div>
              <div className="card-desc">Highest-earning menu items under current filters</div>
            </div>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top_products} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis type="number" stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <YAxis
                  type="category"
                  dataKey="product_detail"
                  width={150}
                  stroke="#b8a695"
                  tick={{ fontSize: 11 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#d48c4e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Revenue by Category</div>
              <div className="card-desc">Category sales distribution and contribution share</div>
            </div>
          </div>
          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis
                  dataKey="product_category"
                  stroke="#b8a695"
                  angle={-25}
                  textAnchor="end"
                  height={64}
                  tick={{ fontSize: 11 }}
                />
                <YAxis stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#e9b37c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Revenue by Store Location</div>
              <div className="card-desc">Store-level revenue comparison across NYC locations</div>
            </div>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locations}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis dataKey="store_location" stroke="#b8a695" tick={{ fontSize: 12 }} />
                <YAxis stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#8fb996" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Product Segment Distribution</div>
              <div className="card-desc">Share of revenue generated by each strategic quadrant</div>
            </div>
          </div>
          <div style={{ height: 260, display: "flex", alignItems: "center" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segments}
                  dataKey="revenue"
                  nameKey="segment"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {segments.map((entry) => (
                    <Cell
                      key={entry.segment}
                      fill={SEGMENT_COLORS[entry.segment] || "#d48c4e"}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ minWidth: 185, display: "flex", flexDirection: "column", gap: 8 }}>
              {segments.map((seg) => (
                <div key={seg.segment} style={{ fontSize: "0.8rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        background: SEGMENT_COLORS[seg.segment],
                      }}
                    />
                    <span style={{ color: "#f6efe7", fontWeight: 600 }}>{seg.segment}</span>
                  </div>
                  <div style={{ color: "#857363", paddingLeft: 17 }}>
                    {seg.product_count} SKUs · {seg.revenue_share_pct}% rev
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Key Business Insights</div>
            <div className="card-desc">Calculated directly from filtered transaction records</div>
          </div>
        </div>
        <div className="grid-2" style={{ marginBottom: 0 }}>
          {key_insights.map((item, idx) => (
            <div className="insight-item" key={idx}>
              <div style={{ fontSize: "0.76rem", color: "#857363", textTransform: "uppercase" }}>
                {item.title}
              </div>
              <div className="insight-metric">{item.metric}</div>
              <div style={{ fontSize: "0.85rem", color: "#b8a695" }}>{item.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. PRODUCT PERFORMANCE PAGE
   ========================================================================= */
export function ProductsPage({ data, topN }) {
  const [viewMode, setViewMode] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState(null);

  if (!data || !data.products || data.products.length === 0) return <EmptyState />;

  const activeProduct =
    selectedProduct && data.products.find((p) => p.product_id === selectedProduct.product_id)
      ? selectedProduct
      : data.products[0];

  const rowsByMode = {
    all: data.products,
    top_rev: data.top_by_revenue,
    bottom_rev: data.bottom_by_revenue,
    top_units: data.top_by_units,
    bottom_units: data.bottom_by_units,
    top_eff: data.top_efficiency,
    bottom_eff: data.bottom_efficiency,
    high_rev_low_vol: data.high_rev_low_vol,
  };

  const displayedRows = rowsByMode[viewMode] || data.products;

  return (
    <div>
      <div className="notice-banner">
        <Info size={18} style={{ color: "#e9b37c", flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: "#f6efe7" }}>Product Efficiency Score Note:</strong>{" "}
          {data.efficiency_note}
        </div>
      </div>

      {/* Selected Product Detail Card */}
      {activeProduct && (
        <div className="card" style={{ marginBottom: 20, borderColor: "rgba(212, 140, 78, 0.35)" }}>
          <div className="card-header">
            <div>
              <div style={{ fontSize: "0.74rem", color: "#d48c4e", fontWeight: 700, textTransform: "uppercase" }}>
                Selected Product Spotlight · Click any row below to inspect
              </div>
              <div className="card-title" style={{ fontSize: "1.35rem", marginTop: 4 }}>
                {activeProduct.product_detail}
              </div>
              <div className="card-desc">
                {activeProduct.product_category} · {activeProduct.product_type} · Product ID #{activeProduct.product_id}
              </div>
            </div>
            <span className={segmentBadgeClass(activeProduct.segment)}>{activeProduct.segment}</span>
          </div>

          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <KpiCard
              label="Total Revenue"
              value={fmtCurrency(activeProduct.revenue)}
              sub={`Rank #${activeProduct.revenue_rank} · ${activeProduct.revenue_contribution_pct}% share`}
              icon={DollarSign}
            />
            <KpiCard
              label="Units Sold"
              value={fmtInt(activeProduct.units_sold)}
              sub={`Volume Rank #${activeProduct.volume_rank}`}
              icon={Package}
            />
            <KpiCard
              label="Avg Selling Price"
              value={fmtCurrency(activeProduct.avg_selling_price)}
              sub={`${fmtInt(activeProduct.transactions)} transactions`}
              icon={Receipt}
            />
            <KpiCard
              label="Efficiency Score"
              value={`${activeProduct.efficiency_score} / 100`}
              sub={`Rev Score ${activeProduct.revenue_score} · Vol Score ${activeProduct.volume_score}`}
              icon={Award}
            />
          </div>
        </div>
      )}

      {/* Top vs Bottom Comparison Charts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top {topN} vs Bottom {topN} Revenue</div>
              <div className="card-desc">Comparing peak earners against lowest-revenue SKUs</div>
            </div>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.top_by_revenue} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis type="number" stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="product_detail" width={145} stroke="#b8a695" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#d48c4e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top {topN} Products by Units Sold</div>
              <div className="card-desc">Highest-demand items by customer unit volume</div>
            </div>
          </div>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.top_by_units} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis type="number" stroke="#857363" />
                <YAxis type="category" dataKey="product_detail" width={145} stroke="#b8a695" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="units_sold" name="Units Sold" fill="#8fb996" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Product Table with View Mode Tabs */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Product Performance Ledger ({displayedRows.length} items)</div>
            <div className="card-desc">Switch views to inspect top, bottom, efficiency, or niche performers</div>
          </div>
        </div>

        <div className="pill-tabs">
          {[
            ["all", "All Products (Ranked)"],
            ["top_rev", `Top ${topN} Revenue`],
            ["bottom_rev", `Bottom ${topN} Revenue`],
            ["top_units", `Top ${topN} Units`],
            ["bottom_units", `Bottom ${topN} Units`],
            ["top_eff", `Top ${topN} Efficiency`],
            ["bottom_eff", `Bottom ${topN} Efficiency`],
            ["high_rev_low_vol", "High Revenue / Low Volume"],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`pill-tab ${viewMode === key ? "active" : ""}`}
              onClick={() => setViewMode(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rev Rank</th>
                <th>Vol Rank</th>
                <th>Product</th>
                <th>Category</th>
                <th>Avg Price</th>
                <th>Units Sold</th>
                <th>Revenue</th>
                <th>Share %</th>
                <th>Efficiency</th>
                <th>Segment</th>
              </tr>
            </thead>
            <tbody>
              {displayedRows.map((p) => (
                <tr
                  key={p.product_id}
                  className={`clickable-row ${
                    activeProduct?.product_id === p.product_id ? "selected-row" : ""
                  }`}
                  onClick={() => setSelectedProduct(p)}
                >
                  <td className="mono">#{p.revenue_rank}</td>
                  <td className="mono">#{p.volume_rank}</td>
                  <td style={{ fontWeight: 600 }}>{p.product_detail}</td>
                  <td style={{ color: "#b8a695" }}>{p.product_category}</td>
                  <td className="mono">{fmtCurrency(p.avg_selling_price)}</td>
                  <td className="mono">{fmtInt(p.units_sold)}</td>
                  <td className="mono">{fmtCurrency(p.revenue)}</td>
                  <td className="mono">{p.revenue_contribution_pct}%</td>
                  <td className="mono" style={{ color: "#e9b37c" }}>{p.efficiency_score}</td>
                  <td>
                    <span className={segmentBadgeClass(p.segment)}>{p.segment}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. CATEGORY & PRODUCT TYPE ANALYSIS PAGE
   ========================================================================= */
export function CategoriesPage({ categoriesData, productTypesData, topN }) {
  const categories = categoriesData?.categories || [];
  const topTypes = productTypesData?.top_items || [];
  if (categories.length === 0) return <EmptyState />;

  return (
    <div>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Category Revenue Comparison</div>
              <div className="card-desc">Total revenue generated by each product category</div>
            </div>
          </div>
          <div style={{ height: 310 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis dataKey="product_category" stroke="#b8a695" angle={-25} textAnchor="end" height={64} tick={{ fontSize: 11 }} />
                <YAxis stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#d48c4e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Category Revenue Share</div>
              <div className="card-desc">Percentage contribution of each category to total sales</div>
            </div>
          </div>
          <div style={{ height: 310, display: "flex", alignItems: "center" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="revenue"
                  nameKey="product_category"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={105}
                  paddingAngle={2}
                >
                  {categories.map((entry, idx) => (
                    <Cell key={entry.product_category} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ minWidth: 165, display: "flex", flexDirection: "column", gap: 6 }}>
              {categories.map((c, idx) => (
                <div key={c.product_category} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", gap: 10 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#f6efe7" }}>
                    <span style={{ width: 9, height: 9, borderRadius: 2, background: COLORS[idx % COLORS.length] }} />
                    {c.product_category}
                  </span>
                  <span className="mono" style={{ color: "#b8a695" }}>{c.revenue_share_pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Units Sold by Category</div>
              <div className="card-desc">Sales volume across menu categories</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} margin={{ bottom: 32 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis dataKey="product_category" stroke="#b8a695" angle={-25} textAnchor="end" height={64} tick={{ fontSize: 11 }} />
                <YAxis stroke="#857363" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="units_sold" name="Units Sold" fill="#8fb996" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Top {topN} Product Types by Revenue</div>
              <div className="card-desc">Sub-category performance ranking</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topTypes} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis type="number" stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="product_type" width={155} stroke="#b8a695" tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#e9b37c" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Category Performance Ranking</div>
            <div className="card-desc">Complete category breakdown sorted by revenue</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Category</th>
                <th>Products</th>
                <th>Transactions</th>
                <th>Units Sold</th>
                <th>Avg Price</th>
                <th>Revenue</th>
                <th>Share %</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.product_category}>
                  <td className="mono">#{c.rank}</td>
                  <td style={{ fontWeight: 600 }}>{c.product_category}</td>
                  <td className="mono">{c.product_count}</td>
                  <td className="mono">{fmtInt(c.transactions)}</td>
                  <td className="mono">{fmtInt(c.units_sold)}</td>
                  <td className="mono">{fmtCurrency(c.avg_price)}</td>
                  <td className="mono">{fmtCurrency(c.revenue)}</td>
                  <td className="mono" style={{ color: "#e9b37c" }}>{c.revenue_share_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   4. PRODUCT SEGMENTATION PAGE
   ========================================================================= */
export function SegmentsPage({ data }) {
  const [activeSeg, setActiveSeg] = useState("Hero Product");
  if (!data || !data.summary || data.summary.length === 0) return <EmptyState />;

  const { thresholds, summary, by_segment } = data;
  const scatterSeries = Object.keys(by_segment);
  const segList = by_segment[activeSeg] || [];

  const segmentDescriptions = {
    "Hero Product": "High volume + High revenue (at or above both medians)",
    "Premium / Niche": "Low volume + High revenue (strong revenue despite fewer units sold)",
    "Volume Driven": "High volume + Low revenue (high unit demand at lower unit price)",
    "Low Impact": "Low volume + Low revenue (review margin, seasonality, and placement before cutting)",
  };

  return (
    <div>
      <div className="notice-banner">
        <Info size={18} style={{ color: "#e9b37c", flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong style={{ color: "#f6efe7" }}>Median Segmentation Thresholds:</strong>{" "}
          Median Units Sold = <span className="mono">{fmtInt(thresholds.median_units)}</span> ·
          Median Revenue = <span className="mono">{fmtCurrency(thresholds.median_revenue)}</span>.
          Products are classified into 4 quadrants relative to these medians.
        </div>
      </div>

      <div className="kpi-grid">
        {summary.map((s) => (
          <div
            key={s.segment}
            className="kpi-card"
            style={{
              cursor: "pointer",
              borderColor: activeSeg === s.segment ? SEGMENT_COLORS[s.segment] : undefined,
            }}
            onClick={() => setActiveSeg(s.segment)}
          >
            <div className="kpi-top">
              <span className={segmentBadgeClass(s.segment)}>{s.segment}</span>
              <span className="mono" style={{ fontSize: "0.85rem", color: "#e9b37c" }}>
                {s.revenue_share_pct}% rev
              </span>
            </div>
            <div className="kpi-value">{s.product_count} Products</div>
            <div className="kpi-sub">
              {fmtCurrency(s.revenue)} · {fmtInt(s.units_sold)} units
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Volume vs Revenue Segmentation Matrix</div>
            <div className="card-desc">Dashed lines mark median units sold and median revenue</div>
          </div>
        </div>
        <div style={{ height: 340 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
              <XAxis type="number" dataKey="units_sold" name="Units Sold" stroke="#b8a695" />
              <YAxis type="number" dataKey="revenue" name="Revenue" stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
              <ZAxis dataKey="product_detail" name="Product" />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const p = payload[0].payload;
                  return (
                    <div
                      style={{
                        background: "#140e0b",
                        border: "1px solid rgba(212,140,78,0.45)",
                        borderRadius: 10,
                        padding: "10px 13px",
                        fontSize: "0.8rem",
                      }}
                    >
                      <div style={{ fontWeight: 700, color: "#e9b37c" }}>{p.product_detail}</div>
                      <div style={{ color: "#b8a695", marginBottom: 4 }}>{p.segment}</div>
                      <div>Revenue: <span className="mono">{fmtCurrency(p.revenue)}</span></div>
                      <div>Units Sold: <span className="mono">{fmtInt(p.units_sold)}</span></div>
                      <div>Avg Price: <span className="mono">{fmtCurrency(p.avg_selling_price)}</span></div>
                    </div>
                  );
                }}
              />
              <ReferenceLine x={thresholds.median_units} stroke="#e9b37c" strokeDasharray="5 5" />
              <ReferenceLine y={thresholds.median_revenue} stroke="#e9b37c" strokeDasharray="5 5" />
              {scatterSeries.map((seg) => (
                <Scatter
                  key={seg}
                  name={seg}
                  data={by_segment[seg]}
                  fill={SEGMENT_COLORS[seg]}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">{activeSeg} ({segList.length} products)</div>
            <div className="card-desc">{segmentDescriptions[activeSeg]}</div>
          </div>
        </div>

        <div className="pill-tabs">
          {summary.map((s) => (
            <button
              key={s.segment}
              className={`pill-tab ${activeSeg === s.segment ? "active" : ""}`}
              onClick={() => setActiveSeg(s.segment)}
            >
              {s.segment} ({s.product_count})
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Category</th>
                <th>Avg Price</th>
                <th>Units Sold</th>
                <th>Revenue</th>
                <th>Share %</th>
                <th>Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {segList.map((p) => (
                <tr key={p.product_id}>
                  <td className="mono">#{p.revenue_rank}</td>
                  <td style={{ fontWeight: 600 }}>{p.product_detail}</td>
                  <td style={{ color: "#b8a695" }}>{p.product_category}</td>
                  <td className="mono">{fmtCurrency(p.avg_selling_price)}</td>
                  <td className="mono">{fmtInt(p.units_sold)}</td>
                  <td className="mono">{fmtCurrency(p.revenue)}</td>
                  <td className="mono">{p.revenue_contribution_pct}%</td>
                  <td className="mono" style={{ color: "#e9b37c" }}>{p.efficiency_score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   5. REVENUE CONCENTRATION (PARETO 80/20) PAGE
   ========================================================================= */
export function ParetoPage({ data }) {
  if (!data || !data.items || data.items.length === 0) return <EmptyState />;
  const { items, summary } = data;

  return (
    <div>
      <div className="kpi-grid">
        <KpiCard
          label="Top 10 Products Share"
          value={`${summary.top_10_share_pct}%`}
          sub="Revenue from top 10 SKUs"
          icon={Target}
        />
        <KpiCard
          label="Top 20 Products Share"
          value={`${summary.top_20_share_pct}%`}
          sub="Revenue from top 20 SKUs"
          icon={Target}
        />
        <KpiCard
          label="Top 30 Products Share"
          value={`${summary.top_30_share_pct}%`}
          sub="Revenue from top 30 SKUs"
          icon={Target}
        />
        <KpiCard
          label="Products for 50% Revenue"
          value={`${summary.products_for_50_pct} / ${summary.total_products}`}
          sub="Half of total sales"
          icon={Layers}
        />
        <KpiCard
          label="Products for 80% Revenue"
          value={`${summary.products_for_80_pct} / ${summary.total_products}`}
          sub={`${summary.pct_products_for_80_revenue}% of catalog`}
          icon={TrendingUp}
        />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Pareto Revenue Concentration Curve (80/20 Principle)</div>
            <div className="card-desc">
              Bars show individual product revenue; curve tracks cumulative revenue share up to 100%
            </div>
          </div>
        </div>
        <div style={{ height: 360 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={items} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
              <XAxis dataKey="revenue_rank" stroke="#b8a695" tick={{ fontSize: 11 }} label={{ value: "Product Revenue Rank", position: "insideBottom", offset: -10, fill: "#857363", fontSize: 12 }} />
              <YAxis yAxisId="left" stroke="#d48c4e" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
              <YAxis yAxisId="right" orientation="right" stroke="#8fb996" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const row = payload[0].payload;
                  return (
                    <div
                      style={{
                        background: "#140e0b",
                        border: "1px solid rgba(212,140,78,0.45)",
                        borderRadius: 10,
                        padding: "10px 13px",
                        fontSize: "0.8rem",
                      }}
                    >
                      <div style={{ fontWeight: 700, color: "#e9b37c" }}>
                        #{row.revenue_rank} · {row.product_detail}
                      </div>
                      <div>Revenue: <span className="mono">{fmtCurrency(row.revenue)}</span></div>
                      <div>Individual Share: <span className="mono">{row.revenue_contribution_pct}%</span></div>
                      <div>Cumulative Share: <span className="mono">{row.cumulative_share_pct}%</span></div>
                    </div>
                  );
                }}
              />
              <ReferenceLine yAxisId="right" y={80} stroke="#c86d5b" strokeDasharray="5 5" label={{ value: "80% Target", fill: "#e08d7d", fontSize: 11, position: "insideTopLeft" }} />
              <Bar yAxisId="left" dataKey="revenue" name="Product Revenue" fill="#d48c4e" radius={[3, 3, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="cumulative_share_pct" name="Cumulative Share %" stroke="#8fb996" strokeWidth={2.4} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Cumulative Revenue Ranking</div>
            <div className="card-desc">Products tagged "Core 80%" together drive 80% of filtered revenue</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Category</th>
                <th>Revenue</th>
                <th>Individual Share %</th>
                <th>Cumulative Revenue</th>
                <th>Cumulative Share %</th>
                <th>Pareto Tier</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.product_id}>
                  <td className="mono">#{row.revenue_rank}</td>
                  <td style={{ fontWeight: 600 }}>{row.product_detail}</td>
                  <td style={{ color: "#b8a695" }}>{row.product_category}</td>
                  <td className="mono">{fmtCurrency(row.revenue)}</td>
                  <td className="mono">{row.revenue_contribution_pct}%</td>
                  <td className="mono">{fmtCurrency(row.cumulative_revenue)}</td>
                  <td className="mono" style={{ color: "#e9b37c" }}>{row.cumulative_share_pct}%</td>
                  <td>
                    <span className={row.within_80_pct ? "tag tag-hero" : "tag tag-low"}>
                      {row.within_80_pct ? "Core 80%" : "Long Tail 20%"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   6. STORE ANALYSIS PAGE
   ========================================================================= */
export function LocationsPage({ data }) {
  if (!data || !data.locations || data.locations.length === 0) return <EmptyState />;
  const { locations, top_location } = data;

  return (
    <div>
      {top_location && (
        <div className="notice-banner">
          <Store size={18} style={{ color: "#e9b37c", flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: "#f6efe7" }}>Highest-Revenue Store:</strong>{" "}
            {top_location.store_location} leads with{" "}
            <span className="mono">{fmtCurrency(top_location.revenue)}</span> ({top_location.revenue_share_pct}% share)
            across <span className="mono">{fmtInt(top_location.transactions)}</span> transactions.
          </div>
        </div>
      )}

      <div className="kpi-grid">
        {locations.map((loc) => (
          <KpiCard
            key={loc.store_location}
            label={`#${loc.rank} · ${loc.store_location}`}
            value={fmtCurrency(loc.revenue)}
            sub={`${loc.revenue_share_pct}% share · AOV ${fmtCurrency(loc.avg_order_value)} · ${fmtInt(loc.units_sold)} units`}
            icon={Store}
          />
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Location Revenue & Units Sold</div>
              <div className="card-desc">Comparing sales scale across stores</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locations}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis dataKey="store_location" stroke="#b8a695" />
                <YAxis stroke="#857363" tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#d48c4e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Average Order Value (AOV) by Store</div>
              <div className="card-desc">Average revenue generated per transaction</div>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locations}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(232,200,165,0.08)" />
                <XAxis dataKey="store_location" stroke="#b8a695" />
                <YAxis stroke="#857363" domain={[0, "auto"]} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="avg_order_value" name="Avg Order Value" fill="#8fb996" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Store Performance Breakdown</div>
            <div className="card-desc">Detailed transaction, volume, and revenue metrics per location</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Store Location</th>
                <th>Store ID</th>
                <th>Active SKUs</th>
                <th>Transactions</th>
                <th>Units Sold</th>
                <th>Units / Txn</th>
                <th>Avg Order Value</th>
                <th>Revenue</th>
                <th>Share %</th>
              </tr>
            </thead>
            <tbody>
              {locations.map((loc) => (
                <tr key={loc.store_location}>
                  <td className="mono">#{loc.rank}</td>
                  <td style={{ fontWeight: 600 }}>{loc.store_location}</td>
                  <td className="mono">{loc.store_id}</td>
                  <td className="mono">{loc.product_count}</td>
                  <td className="mono">{fmtInt(loc.transactions)}</td>
                  <td className="mono">{fmtInt(loc.units_sold)}</td>
                  <td className="mono">{loc.avg_units_per_order}</td>
                  <td className="mono">{fmtCurrency(loc.avg_order_value)}</td>
                  <td className="mono">{fmtCurrency(loc.revenue)}</td>
                  <td className="mono" style={{ color: "#e9b37c" }}>{loc.revenue_share_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   7. BUSINESS INSIGHTS & RECOMMENDATIONS PAGE
   ========================================================================= */
export function InsightsPage({ data }) {
  if (!data || !data.highlights || data.highlights.length === 0) return <EmptyState />;

  return (
    <div>
      <div className="notice-banner">
        <AlertTriangle size={18} style={{ color: "#e9b37c", flexShrink: 0, marginTop: 2 }} />
        <div>{data.caution_note}</div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Analytical Findings Summary</div>
            <div className="card-desc">Evidence derived from live backend calculations</div>
          </div>
        </div>
        <div className="grid-2" style={{ marginBottom: 0 }}>
          {data.highlights.map((h, i) => (
            <div className="insight-item" key={i}>
              <div style={{ fontSize: "0.75rem", color: "#857363", textTransform: "uppercase" }}>
                {h.title}
              </div>
              <div className="insight-metric">{h.metric}</div>
              <div style={{ fontSize: "0.86rem", color: "#b8a695" }}>{h.detail}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Strategic Menu & Revenue Recommendations</div>
            <div className="card-desc">Actionable steps grounded in product segmentation and Pareto analysis</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {data.recommendations.map((rec, i) => (
            <div
              key={i}
              style={{
                padding: "16px 18px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(232,200,165,0.12)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "#f6efe7" }}>
                  <Sparkles size={16} style={{ color: "#d48c4e" }} />
                  {rec.category}
                </div>
                <span
                  className={
                    rec.priority === "High"
                      ? "tag tag-hero"
                      : rec.priority === "Review"
                      ? "tag tag-low"
                      : "tag tag-volume"
                  }
                >
                  Priority: {rec.priority}
                </span>
              </div>
              <div style={{ fontSize: "0.9rem", color: "#e9b37c", marginBottom: 5 }}>{rec.summary}</div>
              <div style={{ fontSize: "0.85rem", color: "#b8a695" }}>{rec.action}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
