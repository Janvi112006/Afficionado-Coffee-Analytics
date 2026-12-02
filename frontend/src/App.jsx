import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Coffee,
  LayoutDashboard,
  Award,
  PieChart as PieIcon,
  Grid,
  TrendingUp,
  Store,
  Lightbulb,
  RotateCcw,
  Search,
  CheckCircle2,
  X,
  Filter,
} from "lucide-react";

import { fetchApi } from "./api.js";
import {
  OverviewPage,
  ProductsPage,
  CategoriesPage,
  SegmentsPage,
  ParetoPage,
  LocationsPage,
  InsightsPage,
} from "./Pages.jsx";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, desc: "Executive KPIs and revenue snapshot across all 2025 transactions" },
  { id: "products", label: "Product Performance", icon: Award, desc: "Rankings, efficiency scores, average prices, and SKU inspector" },
  { id: "categories", label: "Category Analysis", icon: PieIcon, desc: "Category and product-type contribution across the menu" },
  { id: "segments", label: "Product Segmentation", icon: Grid, desc: "Median-based 4-quadrant portfolio classification" },
  { id: "pareto", label: "Revenue Concentration", icon: TrendingUp, desc: "Pareto 80/20 cumulative contribution curve" },
  { id: "locations", label: "Store Analysis", icon: Store, desc: "Location-wise sales, transactions, and average order value" },
  { id: "insights", label: "Business Insights", icon: Lightbulb, desc: "Evidence-based findings and menu optimization recommendations" },
];

const INITIAL_FILTERS = {
  category: "All",
  productType: "All",
  location: "All",
  search: "",
  topN: 10,
};

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filterOptions, setFilterOptions] = useState({
    categories: [],
    product_types: [],
    types_by_category: {},
    locations: [],
    years: [2025],
  });

  const [pageData, setPageData] = useState(null);
  const [extraTypesData, setExtraTypesData] = useState(null);
  const [qualityReport, setQualityReport] = useState(null);
  const [showQualityModal, setShowQualityModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dropdown filter options once on mount
  useEffect(() => {
    fetchApi("filters")
      .then((opts) => setFilterOptions(opts))
      .catch((err) => setError(err.message));
  }, []);

  // Fetch active page data whenever page or filters change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const loadPage = async () => {
      try {
        if (activePage === "overview") {
          const res = await fetchApi("overview", filters);
          if (!cancelled) {
            setPageData(res);
            if (res.data_quality) setQualityReport(res.data_quality);
          }
        } else if (activePage === "products") {
          const res = await fetchApi("products", filters);
          if (!cancelled) setPageData(res);
        } else if (activePage === "categories") {
          const [cats, types] = await Promise.all([
            fetchApi("categories", filters),
            fetchApi("product-types", filters),
          ]);
          if (!cancelled) {
            setPageData(cats);
            setExtraTypesData(types);
          }
        } else if (activePage === "segments") {
          const res = await fetchApi("segments", filters);
          if (!cancelled) setPageData(res);
        } else if (activePage === "pareto") {
          const res = await fetchApi("pareto", filters);
          if (!cancelled) setPageData(res);
        } else if (activePage === "locations") {
          const res = await fetchApi("locations", filters);
          if (!cancelled) setPageData(res);
        } else if (activePage === "insights") {
          const res = await fetchApi("insights", filters);
          if (!cancelled) setPageData(res);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPage();
    return () => {
      cancelled = true;
    };
  }, [activePage, filters]);

  const availableProductTypes =
    filters.category !== "All" && filterOptions.types_by_category[filters.category]
      ? filterOptions.types_by_category[filters.category]
      : filterOptions.product_types;

  const handleCategoryChange = (newCat) => {
    setFilters((prev) => ({
      ...prev,
      category: newCat,
      productType: "All",
    }));
  };

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const currentNav = NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <div className="brand-crest">
              <Coffee size={22} strokeWidth={2.3} />
            </div>
            <div>
              <div className="brand-title">Afficionado</div>
              <div className="brand-subtitle">Coffee Roasters · 2025</div>
            </div>
          </div>

          <nav className="nav-list" aria-label="Dashboard Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activePage === item.id ? "active" : ""}`}
                  onClick={() => setActivePage(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <button
            className="quality-pill"
            onClick={() => setShowQualityModal(true)}
            title="View dataset validation & cleaning log"
          >
            <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <CheckCircle2 size={15} />
              Data Quality Report
            </span>
            <span className="mono">{qualityReport ? qualityReport.clean_rows.toLocaleString() : "149k"}</span>
          </button>
          <div className="scope-caption">
            Product Optimization &amp; Revenue Contribution Analysis · 2025 Dataset
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <div className="page-eyebrow">Afficionado Coffee Roasters Analytics</div>
            <h1 className="page-title">{currentNav.label}</h1>
            <p className="page-subtitle">{currentNav.desc}</p>
          </div>
        </header>

        {/* Global Interactive Filter Bar */}
        <section className="filter-bar" aria-label="Dashboard Filters">
          <div className="filter-field">
            <label className="filter-label" htmlFor="filter-category">
              <Filter size={11} /> Category
            </label>
            <select
              id="filter-category"
              className="filter-control"
              value={filters.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="All">All Categories</option>
              {filterOptions.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label className="filter-label" htmlFor="filter-type">
              Product Type
            </label>
            <select
              id="filter-type"
              className="filter-control"
              value={filters.productType}
              onChange={(e) => setFilters((prev) => ({ ...prev, productType: e.target.value }))}
            >
              <option value="All">All Product Types</option>
              {availableProductTypes.map((pt) => (
                <option key={pt} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label className="filter-label" htmlFor="filter-location">
              Store Location
            </label>
            <select
              id="filter-location"
              className="filter-control"
              value={filters.location}
              onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
            >
              <option value="All">All Locations</option>
              {filterOptions.locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label className="filter-label" htmlFor="filter-search">
              <Search size={11} /> Product Search
            </label>
            <input
              id="filter-search"
              type="text"
              className="filter-control"
              placeholder="e.g. Latte, Chai, Ethiopia..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            />
          </div>

          <div className="filter-field">
            <label className="filter-label" htmlFor="filter-topn">
              Top-N Items
            </label>
            <select
              id="filter-topn"
              className="filter-control"
              value={filters.topN}
              onChange={(e) => setFilters((prev) => ({ ...prev, topN: Number(e.target.value) }))}
            >
              {[5, 10, 15, 20, 30].map((n) => (
                <option key={n} value={n}>
                  Top {n}
                </option>
              ))}
            </select>
          </div>

          <button className="reset-btn" onClick={resetFilters}>
            <RotateCcw size={14} />
            Reset Filters
          </button>
        </section>

        {/* Error / Loading / Page Content */}
        {error && (
          <div className="notice-banner" style={{ borderColor: "#c86d5b", color: "#e08d7d" }}>
            <strong>Backend Connection Error:</strong> {error}. Make sure Flask is running on port 5000.
          </div>
        )}

        {loading ? (
          <div className="card" style={{ textAlign: "center", padding: "56px 20px", color: "#b8a695" }}>
            Loading analytics from Flask API...
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {activePage === "overview" && <OverviewPage data={pageData} topN={filters.topN} />}
              {activePage === "products" && <ProductsPage data={pageData} topN={filters.topN} />}
              {activePage === "categories" && (
                <CategoriesPage
                  categoriesData={pageData}
                  productTypesData={extraTypesData}
                  topN={filters.topN}
                />
              )}
              {activePage === "segments" && <SegmentsPage data={pageData} />}
              {activePage === "pareto" && <ParetoPage data={pageData} />}
              {activePage === "locations" && <LocationsPage data={pageData} />}
              {activePage === "insights" && <InsightsPage data={pageData} />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Data Quality & Validation Modal */}
      {showQualityModal && qualityReport && (
        <div className="modal-backdrop" onClick={() => setShowQualityModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <div className="card-title">Dataset Validation &amp; Cleaning Log</div>
                <div className="card-desc">Source: {qualityReport.source_file}</div>
              </div>
              <button
                onClick={() => setShowQualityModal(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#b8a695",
                  cursor: "pointer",
                }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="table-wrap" style={{ marginBottom: 14 }}>
              <table>
                <tbody>
                  <tr>
                    <td>Raw Records Loaded</td>
                    <td className="mono">{qualityReport.raw_rows.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Clean Records Retained</td>
                    <td className="mono">{qualityReport.clean_rows.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td>Missing Values (All Columns)</td>
                    <td className="mono">{qualityReport.total_missing_cells}</td>
                  </tr>
                  <tr>
                    <td>Exact Duplicate Rows / Txn IDs</td>
                    <td className="mono">
                      {qualityReport.exact_duplicates} / {qualityReport.duplicate_transaction_ids}
                    </td>
                  </tr>
                  <tr>
                    <td>Invalid Quantity (&le; 0) / Price (&le; 0)</td>
                    <td className="mono">
                      {qualityReport.non_positive_qty_rows} / {qualityReport.non_positive_price_rows}
                    </td>
                  </tr>
                  <tr>
                    <td>Calendar Years Present</td>
                    <td className="mono">{qualityReport.years_present.join(", ")}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div style={{ fontSize: "0.85rem", color: "#b8a695", marginBottom: 8 }}>
              <strong style={{ color: "#8fb996" }}>Cleaning Summary:</strong>{" "}
              {qualityReport.cleaning_notes.join(" ")}
            </div>
            <div style={{ fontSize: "0.82rem", color: "#857363" }}>
              {qualityReport.dataset_scope_note}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
