# Project Report: Product Optimization & Revenue Contribution Analysis for Afficionado Coffee Roasters

---

## Executive Summary

This project converts **149,116** point-of-sale transaction records from **Afficionado Coffee Roasters (2025)** into an interactive decision-support analytics platform. Using Python (`Pandas`, `NumPy`, `OpenPyXL`, `Flask`) for data validation and analytical processing and React (`Vite`, `Recharts`, `Framer Motion`, `Lucide React`) for visualization, the system evaluates **80** unique products across **9** categories, **29** product types, and **3** New York City store locations (`Hell's Kitchen`, `Astoria`, and `Lower Manhattan`).

Key verified findings from the 2025 dataset:
- **Total Revenue:** `$698,812.33` across **214,470 units sold** and **149,116 transactions** (overall average order value: `$4.69`).
- **Balanced Revenue Concentration (Pareto 80/20):** Rather than extreme reliance on a handful of items, **43 of 80 products (53.8%)** are required to generate **80%** of total revenue, and **24 products** generate **50%**. The top 10 products contribute **25.38%** of revenue.
- **Top Categories:** **Coffee** (`$269,952.45`, **38.63%**) and **Tea** (`$196,405.95`, **28.11%**) drive two-thirds of business revenue, followed by **Bakery** (`11.78%`) and **Drinking Chocolate** (`10.36%`).
- **Strategic Segmentation:** Using median thresholds (**3,629.5 units** and **`$9,225.00` revenue**), **38 Hero Products** generate **73.35%** of revenue (`$512,548.20`), **2 Premium / Niche** items (`Civet Cat` and `Chocolate Croissant`) contribute **`$23,325.98`** (**3.34%**), **2 Volume Driven** items contribute **`$17,324.00`** (**2.48%**), and **38 Low Impact** products contribute **`$145,614.15`** (**20.84%**).
- **Store Performance:** All three locations perform closely, led by **Hell's Kitchen** (`$236,511.17`, **33.84%**), followed by **Astoria** (`$232,243.91`, **33.23%**) and **Lower Manhattan** (`$230,057.25`, **32.92%**, which achieves the highest average order value at **`$4.81`**).

---

## 1. Introduction

Specialty coffee retailers manage diverse product portfolios spanning espresso beverages, brewed teas, baked goods, coffee beans, syrups, and branded merchandise. Without structured product-level analytics, management often relies on intuition rather than transaction evidence when designing menus, planning inventory, or running promotions. This project builds an end-to-end analytical pipeline and interactive web dashboard for **Afficionado Coffee Roasters** to measure product performance, category contribution, revenue concentration, and store-level differences.

---

## 2. Problem Definition

Raw transaction logs record individual line-item purchases (`transaction_qty` and `unit_price`), which do not immediately reveal:
1. Which products generate the highest and lowest revenue versus sales volume.
2. Whether a small subset of products accounts for most sales (Pareto 80/20 effect).
3. Which high-price, low-volume products quietly deliver meaningful revenue.
4. How performance varies across categories, product types, and store locations.
5. Which low-performing products merit further investigation rather than arbitrary removal.

---

## 3. Project Objectives

- Clean and validate the supplied Excel transaction dataset without silently discarding records.
- Compute consistent business KPIs including revenue contribution, category share, Pareto concentration, and a transparent weighted Product Efficiency Score.
- Classify all 80 products into four actionable segments using median sales volume and median revenue thresholds.
- Compare store performance across all three locations using revenue, units, transactions, and average order value (AOV).
- Deliver a beginner-friendly, responsive Flask + React dashboard with working global filters and evidence-based recommendations.

---

## 4. Dataset Description

- **Source File:** `data/Afficionado Coffee Roasters.xlsx` (Sheet: `Transactions`)
- **Size:** `149,116` rows × `11` columns
- **Time Scope:** Calendar year **2025** only (no multi-year comparison or YoY growth claims are made)
- **Columns Used:**
  - `transaction_id` — Unique integer transaction identifier
  - `year` — Transaction year (`2025`)
  - `transaction_time` — Time of purchase
  - `transaction_qty` — Units purchased per line item (`1` to `8`)
  - `store_id` & `store_location` — Store identifiers (`Hell's Kitchen`, `Astoria`, `Lower Manhattan`)
  - `product_id`, `product_category`, `product_type`, `product_detail` — Product hierarchy (`80` unique SKUs, `9` categories, `29` product types)
  - `unit_price` — Unit selling price (`$0.80` to `$45.00`)
- **Derived Field:** `revenue = transaction_qty × unit_price` (the raw dataset does not contain a `Balance` column).

---

## 5. Tools and Technologies

| Layer | Technology | Role |
| --- | --- | --- |
| Data Processing | Python 3.10, Pandas, NumPy, OpenPyXL | Excel ingestion, validation, aggregation, CSV export |
| Backend API | Flask, Flask-CORS | Lightweight REST API with query-string filtering |
| Frontend UI | React 18, Vite | Single-page interactive analytics dashboard |
| Visualization | Recharts | Bar, Donut, Scatter Quadrant, and Dual-Axis Pareto charts |
| UI Polish & Icons | CSS, Framer Motion, Lucide React | Espresso Roastery dark theme, subtle transitions, icons |

---

## 6. Methodology & System Architecture

The application uses a clean two-tier architecture:
1. **Analytical Engine & API (`backend/analysis.py`, `backend/app.py`):** Loads the Excel dataset once at startup, runs validation checks, exports 7 summary CSVs into `outputs/`, and exposes REST endpoints (`/api/overview`, `/api/products`, `/api/categories`, `/api/product-types`, `/api/segments`, `/api/pareto`, `/api/locations`, `/api/insights`, `/api/filters`).
2. **Interactive Dashboard (`frontend/src/App.jsx`, `frontend/src/Pages.jsx`):** Sends active filter parameters (`category`, `product_type`, `store_location`, `search`, `top_n`) to the Flask backend via Vite's `/api` proxy and updates every KPI card, chart, and table dynamically.

---

## 7. Data Preprocessing & Validation

On every backend startup, `load_and_clean_data()` executes and logs five validation checks:
- **Missing Value Check:** `0` missing cells across all `11` columns.
- **Duplicate Check:** `0` exact duplicate rows and `0` duplicate `transaction_id` values.
- **Data Type Validation:** Coerces numeric identifiers, quantities, years, and prices; strips whitespace from text fields.
- **Positive Quantity & Price Validation:** `0` rows with `transaction_qty <= 0` and `0` rows with `unit_price <= 0`.
- **Cleaning Outcome:** All `149,116` records passed validation; `0` rows were discarded.

---

## 8. Analytical Techniques & KPI Formulas

1. **Product Revenue Contribution (%):**
   $$\text{Product Revenue Contribution} = \frac{\text{Product Revenue}}{\text{Total Revenue}} \times 100$$
2. **Category Revenue Share (%):**
   $$\text{Category Revenue Share} = \frac{\text{Category Revenue}}{\text{Total Revenue}} \times 100$$
3. **Pareto Revenue Concentration:** Products are sorted descending by revenue to compute cumulative revenue share, Top 10 / 20 / 30 share percentages, and the minimum SKU counts reaching 50% and 80% of total revenue.
4. **Product Efficiency Score** *(project-defined weighted score, not a standard industry metric)*:
   $$\text{Revenue Score} = \frac{\text{Product Revenue}}{\text{Max Product Revenue}} \times 100, \quad \text{Volume Score} = \frac{\text{Product Units Sold}}{\text{Max Product Units Sold}} \times 100$$
   $$\text{Efficiency Score} = (0.60 \times \text{Revenue Score}) + (0.40 \times \text{Volume Score})$$
5. **Median-Based Product Segmentation:** Products are classified against median units sold (`3,629.5`) and median revenue (`$9,225.00`) into **Hero Product**, **Premium / Niche**, **Volume Driven**, and **Low Impact**.

---

## 9. Dashboard Implementation

The React dashboard uses a cohesive **Espresso Roastery** dark interface with seven functional sidebar views (`Overview`, `Product Performance`, `Category Analysis`, `Product Segmentation`, `Revenue Concentration`, `Store Analysis`, and `Business Insights`), a global interactive filter bar with a `Reset Filters` button, a clickable product spotlight inspector, and a Data Quality Report modal.

---

## 10. Results and Discussion

### A. Product Performance Highlights
- **Top 5 Products by Revenue:**
  1. `Sustainably Grown Organic Lg` (Drinking Chocolate): `$21,151.75` (`4,453` units, `3.03%` share, Efficiency `97.83`)
  2. `Dark chocolate Lg` (Drinking Chocolate): `$21,006.00` (`4,668` units, `3.01%` share, Efficiency `99.25`)
  3. `Latte Rg` (Coffee): `$19,112.25` (`4,497` units, `2.73%` share, Efficiency `92.42`)
  4. `Cappuccino Lg` (Coffee): `$17,641.75` (`4,151` units, `2.52%` share, Efficiency `85.31`)
  5. `Morning Sunrise Chai Lg` (Tea): `$17,384.00` (`4,346` units, `2.49%` share, Efficiency `86.24`)
- **Bottom Revenue Items:** `Dark chocolate` (Packaged Chocolate, `$755.20`, `118` units), `Earl Grey` (Loose Tea, `$1,270.90`, `142` units), and `Spicy Eye Opener Chai` (Loose Tea, `$1,335.90`, `122` units).

### B. Category & Product Type Performance
| Rank | Category | Revenue | Units Sold | Share % | Avg Price |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Coffee | `$269,952.45` | `89,250` | `38.63%` | `$3.02` |
| 2 | Tea | `$196,405.95` | `69,737` | `28.11%` | `$2.82` |
| 3 | Bakery | `$82,315.64` | `23,214` | `11.78%` | `$3.55` |
| 4 | Drinking Chocolate | `$72,416.00` | `17,457` | `10.36%` | `$4.15` |
| 5 | Coffee beans | `$40,085.25` | `1,828` | `5.74%` | `$21.93` |
| 6 | Branded | `$13,607.00` | `776` | `1.95%` | `$17.53` |
| 7 | Loose Tea | `$11,213.60` | `1,210` | `1.60%` | `$9.27` |
| 8 | Flavours | `$8,408.80` | `10,511` | `1.20%` | `$0.80` |
| 9 | Packaged Chocolate | `$4,407.64` | `487` | `0.63%` | `$9.05` |

Top product types are `Barista Espresso` (`$91,406.20`, `13.08%`), `Brewed Chai tea` (`$77,081.95`, `11.03%`), `Hot chocolate` (`$72,416.00`, `10.36%`), and `Gourmet brewed coffee` (`$70,034.60`, `10.02%`).

### C. Pareto Concentration & Segmentation
- **Pareto 80/20:** Top 10 products = `25.38%`, Top 20 = `44.38%`, Top 30 = `61.52%`. Reaching `50%` of revenue takes `24` products, and reaching `80%` takes `43` products (`53.8%` of catalog). Revenue is well-diversified across core beverages rather than overly concentrated in a tiny minority.
- **High Revenue / Low Volume (`Premium / Niche`):** `Civet Cat` (`$45.00` average price, only `260` units sold yet `$11,700.00` revenue, Rank `#27`) and `Chocolate Croissant` (`$3.76`, `3,096` units, `$11,625.98` revenue, Rank `#28`).
- **Volume Driven:** `Our Old Time Diner Blend Sm` (`4,484` units, `$8,968.00`) and `Columbian Medium Roast Sm` (`4,178` units, `$8,356.00`) — high daily foot-traffic drivers at `$2.00`.

### D. Store Location Performance
- **Hell's Kitchen (#1):** `$236,511.17` (`33.84%`, `50,735` transactions, AOV `$4.66`)
- **Astoria (#2):** `$232,243.91` (`33.23%`, `50,599` transactions, AOV `$4.59`, `79` active SKUs)
- **Lower Manhattan (#3):** `$230,057.25` (`32.92%`, `47,782` transactions, highest AOV at `$4.81` and `1.50` units/transaction)

---

## 11. Business Recommendations

1. **Protect Hero Products (`38` SKUs, `73.35%` of revenue):** Maintain consistent stock and staff prep speed for top performers like `Sustainably Grown Organic Lg`, `Dark chocolate Lg`, `Latte Rg`, and `Cappuccino Lg`.
2. **Promote Premium / Niche Items:** Showcase `Civet Cat` (`$45.00`) and specialty coffee beans (`$21.93` avg price) through barista recommendations and gift displays to expand ticket size without needing high unit volume.
3. **Bundle Volume-Driven Drinks & Flavours:** Pair `$2.00` small brewed coffees and `$0.80` `Flavours` add-ons with `Bakery` items (`$3.55` avg price) to lift average order value in `Astoria` and `Hell's Kitchen` toward `Lower Manhattan`'s `$4.81` benchmark.
4. **Investigate Low-Impact SKUs Before Discontinuation:** While `38` Low Impact products contribute `20.84%` of revenue overall, items like `Loose Tea` and `Packaged Chocolate` should **not** be removed solely due to low unit volume. Management should first evaluate gross profit margins, seasonal demand, shelf-life/spoilage costs, and whether they drive multi-item loyalty baskets.

---

## 12. Limitations

- **No Cost / Margin Data:** The dataset includes `unit_price` and `transaction_qty` but no wholesale cost or COGS, so findings measure gross revenue rather than net profit margin.
- **Single-Year Scope (2025):** Because only 2025 records exist, seasonal year-over-year comparisons cannot be computed.
- **No Customer IDs:** Repeat customer retention and customer lifetime value cannot be tracked directly.

---

## 13. Conclusion

By combining rigorous data validation with clear analytical metrics, this project successfully transforms `149,116` raw transaction rows into an intuitive, decision-ready business intelligence dashboard for Afficionado Coffee Roasters. The analysis demonstrates that revenue is anchored by a resilient core of Hero beverages (`73.35%` of sales), supported by high-ticket niche offerings and consistent performance across all three New York locations.

---

## 14. Future Scope

- Incorporate product cost (`COGS`) to evaluate gross margin alongside gross revenue.
- Add time-of-day staffing heatmaps using `transaction_time` to optimize barista scheduling.
- Introduce basket-affinity (market basket) rules on `transaction_id` / timestamp groupings to automate combo recommendations.
