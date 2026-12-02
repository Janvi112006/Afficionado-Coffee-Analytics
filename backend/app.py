"""
Flask REST API for Afficionado Coffee Roasters Analytics Dashboard.

Loads and validates the transaction dataset once on startup, exports
processed CSV outputs, and serves filtered analytics JSON to React.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from analysis import (
    apply_filters,
    compute_categories,
    compute_insights,
    compute_locations,
    compute_overview,
    compute_pareto,
    compute_product_types,
    compute_products_payload,
    compute_segments,
    export_processed_csvs,
    get_filter_options,
    load_and_clean_data,
)

app = Flask(__name__)
CORS(app)

# Load, validate, and export CSV summaries once when the server starts
DF, QUALITY_REPORT = load_and_clean_data()
export_processed_csvs(DF, QUALITY_REPORT)


def get_query_params():
    """Extract and sanitize filter query parameters from the incoming request."""
    category = request.args.get("category", "All")
    product_type = request.args.get("product_type", "All")
    store_location = request.args.get("store_location", "All")
    search = request.args.get("search", "")
    try:
        top_n = max(1, min(80, int(request.args.get("top_n", 10))))
    except ValueError:
        top_n = 10

    filtered = apply_filters(
        DF,
        category=category,
        product_type=product_type,
        store_location=store_location,
        search=search,
    )
    return filtered, top_n


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "rows": len(DF), "quality": QUALITY_REPORT})


@app.route("/api/filters", methods=["GET"])
def api_filters():
    return jsonify(get_filter_options(DF))


@app.route("/api/overview", methods=["GET"])
def api_overview():
    filtered, top_n = get_query_params()
    return jsonify(compute_overview(filtered, QUALITY_REPORT, top_n=top_n))


@app.route("/api/products", methods=["GET"])
def api_products():
    filtered, top_n = get_query_params()
    return jsonify(compute_products_payload(filtered, top_n=top_n))


@app.route("/api/categories", methods=["GET"])
def api_categories():
    filtered, _ = get_query_params()
    return jsonify({"categories": compute_categories(filtered)})


@app.route("/api/product-types", methods=["GET"])
def api_product_types():
    filtered, top_n = get_query_params()
    return jsonify(compute_product_types(filtered, top_n=top_n))


@app.route("/api/segments", methods=["GET"])
def api_segments():
    filtered, _ = get_query_params()
    return jsonify(compute_segments(filtered))


@app.route("/api/pareto", methods=["GET"])
def api_pareto():
    filtered, _ = get_query_params()
    return jsonify(compute_pareto(filtered))


@app.route("/api/locations", methods=["GET"])
def api_locations():
    filtered, _ = get_query_params()
    return jsonify(compute_locations(filtered))


@app.route("/api/insights", methods=["GET"])
def api_insights():
    filtered, _ = get_query_params()
    return jsonify(compute_insights(filtered))


@app.errorhandler(404)
def not_found(_err):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def server_error(err):
    return jsonify({"error": f"Internal server error: {err}"}), 500


if __name__ == "__main__":
    # threaded=True handles concurrent React API calls smoothly
    app.run(host="127.0.0.1", port=5000, debug=False, threaded=True)
