"""
Data Loading, Validation, Cleaning, and Business Analytics Module
for Afficionado Coffee Roasters (2025 Transaction Dataset).

This module is intentionally written with clean, readable Pandas code
so beginners can easily follow every calculation and business formula.
"""

from pathlib import Path
import os
import numpy as np
import pandas as pd

PROJECT_DIR = Path(__file__).resolve().parent.parent

OUTPUT_DIR = (
    Path("/tmp/coffee-outputs")
    if os.getenv("VERCEL")
    else PROJECT_DIR / "outputs"
)

# Resolve project root directory (one level above /backend)
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
EXCEL_FILE = DATA_DIR / "Afficionado Coffee Roasters.xlsx"

EXCEL_FILE = DATA_DIR / "Afficionado Coffee Roasters.xlsx"
CSV_FILE = DATA_DIR / "Afficionado Coffee Roasters.csv"

EXPECTED_COLUMNS = [
    "transaction_id",
    "year",
    "transaction_time",
    "transaction_qty",
    "store_id",
    "store_location",
    "product_id",
    "unit_price",
    "product_category",
    "product_type",
    "product_detail",
]

SEGMENT_ORDER = ["Hero Product", "Premium / Niche", "Volume Driven", "Low Impact"]


def load_and_clean_data():
    """
    Load the transaction dataset, run data-quality checks, clean invalid rows
    (if any exist, while logging exact reasons), and compute transaction revenue.

    Returns:
        tuple: (cleaned DataFrame, quality_report dict)
    """
    if EXCEL_FILE.exists():
        source_file = EXCEL_FILE.name
        raw_df = pd.read_excel(EXCEL_FILE, engine="openpyxl")
    elif CSV_FILE.exists():
        source_file = CSV_FILE.name
        raw_df = pd.read_csv(CSV_FILE)
    else:
        raise FileNotFoundError(
            f"Dataset not found. Place 'Afficionado Coffee Roasters.xlsx' "
            f"(or .csv) inside '{DATA_DIR}'."
        )

    # Strip accidental whitespace from column names
    raw_df.columns = [str(col).strip() for col in raw_df.columns]

    missing_cols = [col for col in EXPECTED_COLUMNS if col not in raw_df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing expected columns: {missing_cols}")

    total_raw_rows = len(raw_df)

    # 1. Missing value inspection
    missing_by_col = {col: int(raw_df[col].isna().sum()) for col in raw_df.columns}
    total_missing_cells = sum(missing_by_col.values())

    # 2. Duplicate inspection
    exact_duplicates = int(raw_df.duplicated().sum())
    duplicate_txn_ids = int(raw_df["transaction_id"].duplicated().sum())

    # 3. Data type validation & coercion
    df = raw_df.copy()
    df["transaction_id"] = pd.to_numeric(df["transaction_id"], errors="coerce")
    df["year"] = pd.to_numeric(df["year"], errors="coerce")
    df["transaction_qty"] = pd.to_numeric(df["transaction_qty"], errors="coerce")
    df["store_id"] = pd.to_numeric(df["store_id"], errors="coerce")
    df["product_id"] = pd.to_numeric(df["product_id"], errors="coerce")
    df["unit_price"] = pd.to_numeric(df["unit_price"], errors="coerce")

    for text_col in ["store_location", "product_category", "product_type", "product_detail"]:
        df[text_col] = df[text_col].astype(str).str.strip()

    # 4. Identify invalid rows before any removal (never silently discard!)
    null_critical_mask = df[
        ["transaction_id", "transaction_qty", "unit_price", "product_id", "product_detail"]
    ].isna().any(axis=1)
    non_positive_qty_mask = df["transaction_qty"] <= 0
    non_positive_price_mask = df["unit_price"] <= 0

    rows_with_missing = int(null_critical_mask.sum())
    rows_non_positive_qty = int(non_positive_qty_mask.sum())
    rows_non_positive_price = int(non_positive_price_mask.sum())

    # Remove only invalid or exact-duplicate rows and document each step
    cleaning_notes = []
    if exact_duplicates > 0:
        df = df.drop_duplicates()
        cleaning_notes.append(f"Removed {exact_duplicates} exact duplicate rows.")
    if rows_with_missing > 0:
        df = df[~null_critical_mask.loc[df.index]]
        cleaning_notes.append(f"Removed {rows_with_missing} rows with missing critical values.")
    if rows_non_positive_qty > 0:
        df = df[df["transaction_qty"] > 0]
        cleaning_notes.append(f"Removed {rows_non_positive_qty} rows with quantity <= 0.")
    if rows_non_positive_price > 0:
        df = df[df["unit_price"] > 0]
        cleaning_notes.append(f"Removed {rows_non_positive_price} rows with unit price <= 0.")

    if not cleaning_notes:
        cleaning_notes.append(
            "All 149,116 rows passed missing-value, duplicate, positive-quantity, "
            "and positive-price checks. Zero records were removed."
            if total_raw_rows == 149116
            else f"All {total_raw_rows:,} rows passed validation checks. Zero records were removed."
        )

    # Finalize integer types where appropriate
    df["transaction_id"] = df["transaction_id"].astype(int)
    df["year"] = df["year"].astype(int)
    df["transaction_qty"] = df["transaction_qty"].astype(int)
    df["store_id"] = df["store_id"].astype(int)
    df["product_id"] = df["product_id"].astype(int)

    # 5. Calculate line-item revenue: Revenue = transaction_qty * unit_price
    df["revenue"] = (df["transaction_qty"] * df["unit_price"]).round(2)

    years_present = sorted(df["year"].unique().tolist())

    quality_report = {
        "source_file": source_file,
        "raw_rows": total_raw_rows,
        "clean_rows": int(len(df)),
        "rows_removed": int(total_raw_rows - len(df)),
        "columns_count": len(df.columns) - 1,  # excluding derived 'revenue'
        "total_missing_cells": total_missing_cells,
        "missing_by_column": missing_by_col,
        "exact_duplicates": exact_duplicates,
        "duplicate_transaction_ids": duplicate_txn_ids,
        "non_positive_qty_rows": rows_non_positive_qty,
        "non_positive_price_rows": rows_non_positive_price,
        "years_present": years_present,
        "dataset_scope_note": (
            f"Dataset covers calendar year {', '.join(map(str, years_present))} only; "
            "no year-over-year growth claims are made."
        ),
        "cleaning_notes": cleaning_notes,
        "status": "Passed — Clean Dataset" if total_raw_rows == len(df) else "Cleaned with Log",
    }

    print_validation_summary(quality_report)
    return df, quality_report


def print_validation_summary(report):
    """Print a clear data-quality summary to the terminal on startup."""
    print("\n" + "=" * 62)
    print("  AFFICIONADO COFFEE ROASTERS — DATA VALIDATION REPORT")
    print("=" * 62)
    print(f"  Source File          : {report['source_file']}")
    print(f"  Raw Records Loaded   : {report['raw_rows']:,}")
    print(f"  Clean Records Kept   : {report['clean_rows']:,}")
    print(f"  Missing Values Found : {report['total_missing_cells']}")
    print(f"  Exact Duplicates     : {report['exact_duplicates']}")
    print(f"  Duplicate Txn IDs    : {report['duplicate_transaction_ids']}")
    print(f"  Invalid Qty (<= 0)   : {report['non_positive_qty_rows']}")
    print(f"  Invalid Price (<= 0) : {report['non_positive_price_rows']}")
    print(f"  Years in Dataset     : {report['years_present']}")
    for note in report["cleaning_notes"]:
        print(f"  Cleaning Log         : {note}")
    print("=" * 62 + "\n")


def apply_filters(df, category=None, product_type=None, store_location=None, search=None):
    """Filter transactions dynamically based on query parameters."""
    filtered = df
    if category and category != "All":
        filtered = filtered[filtered["product_category"] == category]
    if product_type and product_type != "All":
        filtered = filtered[filtered["product_type"] == product_type]
    if store_location and store_location != "All":
        filtered = filtered[filtered["store_location"] == store_location]
    if search and search.strip():
        term = search.strip().lower()
        mask = (
            filtered["product_detail"].str.lower().str.contains(term, na=False)
            | filtered["product_type"].str.lower().str.contains(term, na=False)
            | filtered["product_category"].str.lower().str.contains(term, na=False)
        )
        filtered = filtered[mask]
    return filtered


def get_filter_options(df):
    """Return available dropdown values and category -> product_type mapping."""
    categories = sorted(df["product_category"].unique().tolist())
    product_types = sorted(df["product_type"].unique().tolist())
    locations = sorted(df["store_location"].unique().tolist())

    types_by_category = {}
    for cat in categories:
        types_by_category[cat] = sorted(
            df[df["product_category"] == cat]["product_type"].unique().tolist()
        )

    return {
        "categories": categories,
        "product_types": product_types,
        "types_by_category": types_by_category,
        "locations": locations,
        "years": sorted(df["year"].unique().tolist()),
    }


def build_product_table(df):
    """
    Aggregate transaction data to product level and calculate:
    - Revenue, Units Sold, Transactions, Average Selling Price
    - Revenue Contribution %
    - Revenue Rank & Volume Rank
    - Revenue Score, Volume Score, and weighted Product Efficiency Score
    - Median-based 4-quadrant Product Segmentation
    """
    if df.empty:
        return pd.DataFrame(), {"median_units": 0.0, "median_revenue": 0.0}

    grouped = (
        df.groupby(
            ["product_id", "product_detail", "product_category", "product_type"],
            as_index=False,
        )
        .agg(
            revenue=("revenue", "sum"),
            units_sold=("transaction_qty", "sum"),
            transactions=("transaction_id", "count"),
            avg_unit_price=("unit_price", "mean"),
        )
    )

    total_revenue = float(grouped["revenue"].sum())
    max_revenue = float(grouped["revenue"].max()) if len(grouped) else 0.0
    max_units = float(grouped["units_sold"].max()) if len(grouped) else 0.0

    # Realized average selling price = product revenue / units sold
    grouped["avg_selling_price"] = (grouped["revenue"] / grouped["units_sold"]).round(2)
    grouped["revenue"] = grouped["revenue"].round(2)

    # Product Revenue Contribution (%) = Product Revenue / Total Revenue * 100
    grouped["revenue_contribution_pct"] = (
        (grouped["revenue"] / total_revenue * 100).round(2) if total_revenue > 0 else 0.0
    )

    # Project-defined normalized weighted Product Efficiency Score (60% revenue, 40% volume)
    grouped["revenue_score"] = (
        (grouped["revenue"] / max_revenue * 100).round(2) if max_revenue > 0 else 0.0
    )
    grouped["volume_score"] = (
        (grouped["units_sold"] / max_units * 100).round(2) if max_units > 0 else 0.0
    )
    grouped["efficiency_score"] = (
        0.60 * grouped["revenue_score"] + 0.40 * grouped["volume_score"]
    ).round(2)

    # Sort highest revenue first and assign ranks
    grouped = grouped.sort_values(
        by=["revenue", "units_sold"], ascending=[False, False]
    ).reset_index(drop=True)
    grouped["revenue_rank"] = grouped.index + 1
    grouped["volume_rank"] = (
        grouped["units_sold"].rank(method="min", ascending=False).astype(int)
    )

    # Cumulative revenue share for Pareto analysis
    grouped["cumulative_revenue"] = grouped["revenue"].cumsum().round(2)
    grouped["cumulative_share_pct"] = (
        (grouped["cumulative_revenue"] / total_revenue * 100).round(2)
        if total_revenue > 0
        else 0.0
    )

    # Product Segmentation using median thresholds
    median_units = float(grouped["units_sold"].median())
    median_revenue = float(grouped["revenue"].median())

    def classify_segment(row):
        high_vol = row["units_sold"] >= median_units
        high_rev = row["revenue"] >= median_revenue
        if high_vol and high_rev:
            return "Hero Product"
        if (not high_vol) and high_rev:
            return "Premium / Niche"
        if high_vol and (not high_rev):
            return "Volume Driven"
        return "Low Impact"

    grouped["segment"] = grouped.apply(classify_segment, axis=1)

    thresholds = {
        "median_units": round(median_units, 2),
        "median_revenue": round(median_revenue, 2),
    }
    return grouped, thresholds


def compute_pareto(df):
    """Calculate Pareto 80/20 metrics and ranked product curve."""
    prod_df, _ = build_product_table(df)
    if prod_df.empty:
        return {
            "items": [],
            "summary": {
                "total_products": 0,
                "top_10_share_pct": 0.0,
                "top_20_share_pct": 0.0,
                "top_30_share_pct": 0.0,
                "products_for_50_pct": 0,
                "products_for_80_pct": 0,
                "pct_products_for_80_revenue": 0.0,
            },
        }

    total_products = len(prod_df)

    def top_k_share(k):
        return round(float(prod_df.head(k)["revenue_contribution_pct"].sum()), 2)

    def products_needed_for(target_pct):
        idx = prod_df[prod_df["cumulative_share_pct"] >= target_pct].index
        return int(idx[0] + 1) if len(idx) > 0 else total_products

    p80 = products_needed_for(80.0)
    prod_df["within_80_pct"] = prod_df["revenue_rank"] <= p80

    summary = {
        "total_products": total_products,
        "top_10_share_pct": top_k_share(10),
        "top_20_share_pct": top_k_share(20),
        "top_30_share_pct": top_k_share(30),
        "products_for_50_pct": products_needed_for(50.0),
        "products_for_80_pct": p80,
        "pct_products_for_80_revenue": round((p80 / total_products) * 100, 1)
        if total_products > 0
        else 0.0,
    }

    return {"items": prod_df.to_dict(orient="records"), "summary": summary}


def compute_categories(df):
    """Calculate revenue, units, share %, and rank for each product category."""
    if df.empty:
        return []

    total_rev = float(df["revenue"].sum())
    cat_df = (
        df.groupby("product_category", as_index=False)
        .agg(
            revenue=("revenue", "sum"),
            units_sold=("transaction_qty", "sum"),
            transactions=("transaction_id", "count"),
            product_count=("product_id", "nunique"),
        )
        .sort_values(by="revenue", ascending=False)
        .reset_index(drop=True)
    )
    cat_df["revenue"] = cat_df["revenue"].round(2)
    cat_df["revenue_share_pct"] = (
        (cat_df["revenue"] / total_rev * 100).round(2) if total_rev > 0 else 0.0
    )
    cat_df["avg_price"] = (cat_df["revenue"] / cat_df["units_sold"]).round(2)
    cat_df["rank"] = cat_df.index + 1
    return cat_df.to_dict(orient="records")


def compute_product_types(df, top_n=10):
    """Calculate revenue, units sold, and rank by product type."""
    if df.empty:
        return {"items": [], "top_items": []}

    total_rev = float(df["revenue"].sum())
    type_df = (
        df.groupby(["product_type", "product_category"], as_index=False)
        .agg(
            revenue=("revenue", "sum"),
            units_sold=("transaction_qty", "sum"),
            transactions=("transaction_id", "count"),
            product_count=("product_id", "nunique"),
        )
        .sort_values(by="revenue", ascending=False)
        .reset_index(drop=True)
    )
    type_df["revenue"] = type_df["revenue"].round(2)
    type_df["revenue_share_pct"] = (
        (type_df["revenue"] / total_rev * 100).round(2) if total_rev > 0 else 0.0
    )
    type_df["rank"] = type_df.index + 1

    records = type_df.to_dict(orient="records")
    return {"items": records, "top_items": records[:top_n]}


def compute_segments(df):
    """Group products into the 4 median-based performance segments."""
    prod_df, thresholds = build_product_table(df)
    if prod_df.empty:
        return {"thresholds": thresholds, "summary": [], "by_segment": {}}

    total_rev = float(prod_df["revenue"].sum())
    summary = []
    by_segment = {}

    for seg in SEGMENT_ORDER:
        seg_df = prod_df[prod_df["segment"] == seg].copy()
        seg_rev = round(float(seg_df["revenue"].sum()), 2)
        seg_units = int(seg_df["units_sold"].sum())
        summary.append(
            {
                "segment": seg,
                "product_count": int(len(seg_df)),
                "revenue": seg_rev,
                "revenue_share_pct": round((seg_rev / total_rev * 100), 2)
                if total_rev > 0
                else 0.0,
                "units_sold": seg_units,
                "avg_efficiency_score": round(float(seg_df["efficiency_score"].mean()), 2)
                if len(seg_df)
                else 0.0,
            }
        )
        by_segment[seg] = seg_df.to_dict(orient="records")

    return {"thresholds": thresholds, "summary": summary, "by_segment": by_segment}


def compute_locations(df):
    """Calculate revenue, units, transactions, and average order value by store location."""
    if df.empty:
        return {"locations": [], "top_location": None}

    total_rev = float(df["revenue"].sum())
    loc_df = (
        df.groupby(["store_id", "store_location"], as_index=False)
        .agg(
            revenue=("revenue", "sum"),
            units_sold=("transaction_qty", "sum"),
            transactions=("transaction_id", "count"),
            product_count=("product_id", "nunique"),
        )
        .sort_values(by="revenue", ascending=False)
        .reset_index(drop=True)
    )
    loc_df["revenue"] = loc_df["revenue"].round(2)
    loc_df["avg_order_value"] = (loc_df["revenue"] / loc_df["transactions"]).round(2)
    loc_df["avg_units_per_order"] = (loc_df["units_sold"] / loc_df["transactions"]).round(2)
    loc_df["revenue_share_pct"] = (
        (loc_df["revenue"] / total_rev * 100).round(2) if total_rev > 0 else 0.0
    )
    loc_df["rank"] = loc_df.index + 1

    records = loc_df.to_dict(orient="records")
    return {"locations": records, "top_location": records[0] if records else None}


def compute_products_payload(df, top_n=10):
    """Build complete product performance response including top/bottom rankings."""
    prod_df, thresholds = build_product_table(df)
    if prod_df.empty:
        return {
            "products": [],
            "top_by_revenue": [],
            "bottom_by_revenue": [],
            "top_by_units": [],
            "bottom_by_units": [],
            "top_efficiency": [],
            "bottom_efficiency": [],
            "high_rev_low_vol": [],
            "thresholds": thresholds,
            "efficiency_note": (
                "Efficiency Score = (0.60 x Revenue Score) + (0.40 x Volume Score). "
                "This is a project-defined weighted score, not a standard industry metric."
            ),
        }

    top_rev = prod_df.head(top_n).to_dict(orient="records")
    bottom_rev = (
        prod_df.sort_values(by=["revenue", "units_sold"], ascending=[True, True])
        .head(top_n)
        .to_dict(orient="records")
    )
    top_units = (
        prod_df.sort_values(by=["units_sold", "revenue"], ascending=[False, False])
        .head(top_n)
        .to_dict(orient="records")
    )
    bottom_units = (
        prod_df.sort_values(by=["units_sold", "revenue"], ascending=[True, True])
        .head(top_n)
        .to_dict(orient="records")
    )
    top_eff = (
        prod_df.sort_values(by="efficiency_score", ascending=False)
        .head(top_n)
        .to_dict(orient="records")
    )
    bottom_eff = (
        prod_df.sort_values(by="efficiency_score", ascending=True)
        .head(top_n)
        .to_dict(orient="records")
    )
    # Products generating strong revenue despite lower sales volume
    high_rev_low_vol = (
        prod_df[prod_df["segment"] == "Premium / Niche"]
        .sort_values(by="revenue", ascending=False)
        .to_dict(orient="records")
    )

    return {
        "products": prod_df.to_dict(orient="records"),
        "top_by_revenue": top_rev,
        "bottom_by_revenue": bottom_rev,
        "top_by_units": top_units,
        "bottom_by_units": bottom_units,
        "top_efficiency": top_eff,
        "bottom_efficiency": bottom_eff,
        "high_rev_low_vol": high_rev_low_vol,
        "thresholds": thresholds,
        "efficiency_note": (
            "Efficiency Score = (0.60 x Revenue Score) + (0.40 x Volume Score). "
            "This is a project-defined weighted performance score, not a standard industry metric."
        ),
    }


def compute_insights(df):
    """Generate evidence-based business findings and recommendations from calculated metrics."""
    if df.empty:
        return {
            "highlights": [],
            "recommendations": [],
            "caution_note": "No matching transactions for the active filter selection.",
        }

    prod_df, thresholds = build_product_table(df)
    pareto = compute_pareto(df)["summary"]
    categories = compute_categories(df)
    segments = compute_segments(df)["summary"]
    locations = compute_locations(df)["locations"]

    total_rev = float(df["revenue"].sum())
    total_units = int(df["transaction_qty"].sum())
    total_txns = int(len(df))

    top_product = prod_df.iloc[0]
    bottom_product = prod_df.iloc[-1]
    top_cat = categories[0] if categories else None
    bottom_cat = categories[-1] if categories else None
    top_loc = locations[0] if locations else None
    bottom_loc = locations[-1] if locations else None

    hero_seg = next((s for s in segments if s["segment"] == "Hero Product"), None)
    premium_seg = next((s for s in segments if s["segment"] == "Premium / Niche"), None)
    volume_seg = next((s for s in segments if s["segment"] == "Volume Driven"), None)
    low_seg = next((s for s in segments if s["segment"] == "Low Impact"), None)

    premium_products = prod_df[prod_df["segment"] == "Premium / Niche"].head(3)
    volume_products = prod_df[prod_df["segment"] == "Volume Driven"].head(3)
    low_products = prod_df[prod_df["segment"] == "Low Impact"].tail(5)

    highlights = [
        {
            "title": "Revenue Concentration (Pareto 80/20)",
            "metric": f"{pareto['products_for_80_pct']} of {pareto['total_products']} products ({pareto['pct_products_for_80_revenue']}%)",
            "detail": (
                f"Generate 80% of total revenue (${total_rev:,.2f}). "
                f"The top 10 products alone account for {pareto['top_10_share_pct']}% of sales."
            ),
        },
        {
            "title": "Top Revenue Performer",
            "metric": top_product["product_detail"],
            "detail": (
                f"Generated ${top_product['revenue']:,.2f} ({top_product['revenue_contribution_pct']}% share) "
                f"across {int(top_product['units_sold']):,} units with an efficiency score of {top_product['efficiency_score']}."
            ),
        },
        {
            "title": "Category Dominance",
            "metric": f"{top_cat['product_category']} ({top_cat['revenue_share_pct']}%)" if top_cat else "N/A",
            "detail": (
                f"{top_cat['product_category']} leads with ${top_cat['revenue']:,.2f} across "
                f"{top_cat['units_sold']:,} units, while {bottom_cat['product_category']} contributes "
                f"${bottom_cat['revenue']:,.2f} ({bottom_cat['revenue_share_pct']}%)."
                if top_cat and bottom_cat
                else ""
            ),
        },
        {
            "title": "Store Performance Spread",
            "metric": f"{top_loc['store_location']} leads (${top_loc['revenue']:,.2f})" if top_loc else "N/A",
            "detail": (
                f"{top_loc['store_location']} accounts for {top_loc['revenue_share_pct']}% of revenue "
                f"(AOV ${top_loc['avg_order_value']:.2f}), compared to {bottom_loc['store_location']} "
                f"at ${bottom_loc['revenue']:,.2f} (AOV ${bottom_loc['avg_order_value']:.2f})."
                if top_loc and bottom_loc
                else ""
            ),
        },
    ]

    recommendations = [
        {
            "category": "Retain & Protect Hero Products",
            "priority": "High",
            "summary": (
                f"Protect availability and consistency for the {hero_seg['product_count']} Hero Products "
                f"that drive {hero_seg['revenue_share_pct']}% (${hero_seg['revenue']:,.2f}) of total revenue."
                if hero_seg
                else "Protect top-performing hero items."
            ),
            "action": (
                f"Ensure priority inventory and prominent menu placement for top performers such as "
                f"{', '.join(prod_df.head(3)['product_detail'].tolist())}."
            ),
        },
        {
            "category": "Promote High-Value Premium / Niche Items",
            "priority": "High",
            "summary": (
                f"{premium_seg['product_count']} Premium / Niche items generate {premium_seg['revenue_share_pct']}% "
                f"of revenue (${premium_seg['revenue']:,.2f}) despite below-median sales volume."
                if premium_seg
                else "Promote high-revenue, lower-volume items."
            ),
            "action": (
                f"Feature high-ticket items like {', '.join(premium_products['product_detail'].tolist())} "
                f"in barista recommendations, tasting flights, or seasonal displays to lift transaction value."
                if len(premium_products) > 0
                else "Highlight specialty coffee beans and packaged items at point of sale."
            ),
        },
        {
            "category": "Bundle Volume-Driven Add-Ons",
            "priority": "Medium",
            "summary": (
                f"{volume_seg['product_count']} Volume Driven items sell above the median unit threshold "
                f"({thresholds['median_units']:,.0f} units) but contribute {volume_seg['revenue_share_pct']}% of revenue."
                if volume_seg
                else "Leverage high-traffic low-ticket items."
            ),
            "action": (
                f"Pair high-frequency items like {', '.join(volume_products['product_detail'].tolist())} "
                f"with specialty drinks or bakery combos to increase average order value."
                if len(volume_products) > 0
                else "Create drink + pastry/syrup bundle offers."
            ),
        },
        {
            "category": "Menu Review — Low-Impact Items (Investigate Before Removal)",
            "priority": "Review",
            "summary": (
                f"{low_seg['product_count']} Low Impact products sit below both median units "
                f"({thresholds['median_units']:,.0f}) and median revenue (${thresholds['median_revenue']:,.2f}), "
                f"contributing {low_seg['revenue_share_pct']}% of total revenue."
                if low_seg
                else "Audit bottom-performing items."
            ),
            "action": (
                f"Review items such as {', '.join(low_products['product_detail'].tolist())} "
                f"(lowest: {bottom_product['product_detail']} at ${bottom_product['revenue']:,.2f}). "
                "Do NOT remove solely due to low volume—first check profit margin, seasonal demand, "
                "store-specific availability, and whether they anchor loyal customer baskets."
            ),
        },
        {
            "category": "Category Focus & Store Benchmarking",
            "priority": "Medium",
            "summary": (
                f"Top 3 categories generate "
                f"{round(sum(c['revenue_share_pct'] for c in categories[:3]), 1)}% of revenue across "
                f"{total_txns:,} transactions ({total_units:,} units)."
                if len(categories) >= 3
                else "Monitor category balance."
            ),
            "action": (
                f"Analyze why {top_loc['store_location']} achieves ${top_loc['avg_order_value']:.2f} AOV "
                f"and test cross-selling top categories in lower-performing locations."
                if top_loc
                else "Benchmark store-level upselling practices."
            ),
        },
    ]

    return {
        "highlights": highlights,
        "recommendations": recommendations,
        "caution_note": (
            "All findings reflect 2025 transaction data only. Low-performing items should undergo "
            "margin, store-level, and basket-affinity review before any menu discontinuation."
        ),
    }


def compute_overview(df, quality_report, top_n=10):
    """Build payload for the Overview page."""
    prod_df, _ = build_product_table(df)
    pareto = compute_pareto(df)["summary"]
    categories = compute_categories(df)
    locations = compute_locations(df)["locations"]
    segments = compute_segments(df)["summary"]
    insights = compute_insights(df)

    total_rev = round(float(df["revenue"].sum()), 2) if not df.empty else 0.0
    total_units = int(df["transaction_qty"].sum()) if not df.empty else 0
    total_txns = int(len(df))
    num_products = int(df["product_id"].nunique()) if not df.empty else 0
    avg_order_value = round(total_rev / total_txns, 2) if total_txns > 0 else 0.0

    return {
        "kpis": {
            "total_revenue": total_rev,
            "total_units": total_units,
            "total_transactions": total_txns,
            "num_products": num_products,
            "avg_order_value": avg_order_value,
            "top_10_concentration_pct": pareto["top_10_share_pct"],
            "products_for_80_pct": pareto["products_for_80_pct"],
        },
        "top_products": prod_df.head(top_n).to_dict(orient="records") if not prod_df.empty else [],
        "categories": categories,
        "locations": locations,
        "segments": segments,
        "key_insights": insights["highlights"],
        "data_quality": quality_report,
    }


def export_processed_csvs(df, quality_report):
    """Export cleaned summary tables to the /outputs folder as CSV deliverables."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    prod_df, _ = build_product_table(df)
    pareto_df = pd.DataFrame(compute_pareto(df)["items"])
    cat_df = pd.DataFrame(compute_categories(df))
    type_df = pd.DataFrame(compute_product_types(df)["items"])
    loc_df = pd.DataFrame(compute_locations(df)["locations"])
    seg_summary_df = pd.DataFrame(compute_segments(df)["summary"])

    prod_df.to_csv(OUTPUT_DIR / "product_performance.csv", index=False)
    pareto_df.to_csv(OUTPUT_DIR / "pareto_analysis.csv", index=False)
    cat_df.to_csv(OUTPUT_DIR / "category_analysis.csv", index=False)
    type_df.to_csv(OUTPUT_DIR / "product_type_analysis.csv", index=False)
    loc_df.to_csv(OUTPUT_DIR / "store_location_analysis.csv", index=False)
    seg_summary_df.to_csv(OUTPUT_DIR / "product_segmentation_summary.csv", index=False)

    quality_rows = [
        {"metric": "source_file", "value": quality_report["source_file"]},
        {"metric": "raw_rows", "value": quality_report["raw_rows"]},
        {"metric": "clean_rows", "value": quality_report["clean_rows"]},
        {"metric": "rows_removed", "value": quality_report["rows_removed"]},
        {"metric": "total_missing_cells", "value": quality_report["total_missing_cells"]},
        {"metric": "exact_duplicates", "value": quality_report["exact_duplicates"]},
        {"metric": "duplicate_transaction_ids", "value": quality_report["duplicate_transaction_ids"]},
        {"metric": "non_positive_qty_rows", "value": quality_report["non_positive_qty_rows"]},
        {"metric": "non_positive_price_rows", "value": quality_report["non_positive_price_rows"]},
        {"metric": "years_present", "value": ", ".join(map(str, quality_report["years_present"]))},
    ]
    pd.DataFrame(quality_rows).to_csv(OUTPUT_DIR / "data_quality_summary.csv", index=False)
    print(f"Exported 7 processed CSV files to: {OUTPUT_DIR}")
