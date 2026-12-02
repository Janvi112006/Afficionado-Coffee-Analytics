# Product Optimization & Revenue Contribution Analysis — Afficionado Coffee Roasters

A clean, beginner-friendly full-stack analytics web application built to analyze **149,116** coffee shop transactions from **2025** and turn raw sales records into actionable menu, category, Pareto (80/20), segmentation, and store-location insights.

---

## Project Structure (Minimal & Easy to Understand)

```text
coffee/
├── data/
│   └── Afficionado Coffee Roasters.xlsx   # Original 2025 transaction dataset (read-only)
├── backend/
│   ├── analysis.py                         # Data validation, cleaning, KPIs & CSV export
│   ├── app.py                              # Flask REST API serving processed JSON
│   └── requirements.txt                    # Python dependencies
├── frontend/
│   ├── index.html                          # Entry HTML + editorial typography
│   ├── package.json                        # React, Vite, Recharts, Framer Motion, Lucide
│   ├── vite.config.js                      # Vite config with /api proxy to Flask
│   └── src/
│       ├── main.jsx                        # React root mount
│       ├── index.css                       # Espresso Roastery dark theme styles
│       ├── api.js                          # Fetch helper passing active filters
│       ├── Pages.jsx                       # All 7 analytics dashboard views
│       └── App.jsx                         # Sidebar, global filter bar, routing & modal
├── outputs/                                # Processed CSV tables generated automatically
├── README.md                               # Setup & execution guide
├── REPORT.md                               # Complete university project report
└── .gitignore
```

---

## Key Features Implemented

- **Data Validation & Cleaning Log:** Checks missing values, exact duplicates, duplicate `transaction_id`, data types, positive quantities (`> 0`), and positive prices (`> 0`), then computes `Revenue = transaction_qty * unit_price`.
- **8 Business KPIs:** Total Revenue, Units Sold, Transactions, Product Revenue Contribution %, Product Sales Volume, Category Revenue Share %, Revenue Concentration Ratio (Top 10/20/30 and 50%/80% thresholds), and weighted **Product Efficiency Score** (`0.60 × Revenue Score + 0.40 × Volume Score` — clearly noted as a project-defined score).
- **7 Dashboard Views:**
  1. **Overview** — KPI cards, top products, category & location charts, segment breakdown, key insights
  2. **Product Performance** — Searchable ranked table, top/bottom revenue & units views, efficiency leaders, high-revenue/low-volume spotlight, and clickable SKU detail panel
  3. **Category Analysis** — Category revenue bars, revenue share donut, units sold, and top product types
  4. **Product Segmentation** — Median-based 4-quadrant matrix (`Hero Product`, `Premium / Niche`, `Volume Driven`, `Low Impact`)
  5. **Revenue Concentration** — Dual-axis Pareto 80/20 chart and cumulative share table
  6. **Store Analysis** — Location revenue, units sold, transactions, and Average Order Value (AOV)
  7. **Business Insights** — Evidence-based findings and practical menu optimization recommendations
- **Interactive Global Filters:** Filter dynamically by **Category**, **Product Type**, **Store Location**, **Product Search**, and **Top-N**, plus a one-click **Reset Filters** button.

---

## How to Run on Windows (VS Code + PowerShell)

You will open **two PowerShell terminals** inside VS Code (`Terminal -> New Terminal`).

### Terminal 1 — Start the Python Backend (Flask)

```powershell
# 1. Install Python dependencies (first time only)
pip install -r backend/requirements.txt

# 2. Run the Flask API server
python backend/app.py
```

When the backend starts, it prints the **Data Validation Report** in the terminal, exports 7 summary CSV files into `outputs/`, and listens on:
`http://127.0.0.1:5000`

> Leave Terminal 1 running while using the dashboard.

### Terminal 2 — Start the React Frontend (Vite)

```powershell
# 1. Move into the frontend folder
cd frontend

# 2. Install Node packages (first time only)
npm install

# 3. Start the Vite development server
npm run dev
```

Open the URL printed in Terminal 2 (usually `http://localhost:5173`) in your browser.

---

## Backend API Endpoints

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Server health and dataset row count |
| `GET /api/filters` | Available categories, product types, and store locations |
| `GET /api/overview` | KPIs, top products, categories, locations, segments, quality log |
| `GET /api/products` | All ranked products, top/bottom revenue & units, efficiency scores |
| `GET /api/categories` | Category revenue, units sold, share %, and rankings |
| `GET /api/product-types` | Product type revenue and unit rankings |
| `GET /api/segments` | Median thresholds and 4-quadrant product segments |
| `GET /api/pareto` | Pareto cumulative revenue curve and 50%/80% counts |
| `GET /api/locations` | Store-level revenue, units, transactions, and AOV |
| `GET /api/insights` | Evidence-based findings and strategic recommendations |

All analytics endpoints support optional query parameters: `?category=...&product_type=...&store_location=...&search=...&top_n=10`.
