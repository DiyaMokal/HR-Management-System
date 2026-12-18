"""Employee API routes."""

from flask import Blueprint, jsonify, request

from services.bigquery_service import BigQueryService

employees_bp = Blueprint("employees", __name__, url_prefix="/api/employees")


def _get_service() -> BigQueryService:
    """Lazy-init BigQuery service per request."""
    return BigQueryService()


@employees_bp.route("", methods=["GET"])
def list_employees():
    """
    GET /api/employees
    Query params:
      - search: partial match on employee_name
      - department: exact department filter
    """
    search = request.args.get("search", "").strip() or None
    department = request.args.get("department", "").strip() or None

    try:
        service = _get_service()
        employees = service.get_employees(search=search, department=department)
        return jsonify({"success": True, "data": employees, "count": len(employees)})
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("", methods=["POST"])
def create_employee():
    """
    POST /api/employees
    JSON body: employee_id, employee_name, department, email, joining_date
    Rejects duplicate employee_id with 409 Conflict.
    """
    body = request.get_json(silent=True)
    if not body or not isinstance(body, dict):
        return jsonify({"success": False, "error": "JSON body required."}), 400

    try:
        service = _get_service()
        result = service.create_employee(body)
        return jsonify({"success": True, **result}), 201
    except ValueError as exc:
        error_msg = str(exc)
        status = 409 if "already exists" in error_msg.lower() else 400
        return jsonify({"success": False, "error": error_msg}), status
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("/departments", methods=["GET"])
def list_departments():
    """GET /api/employees/departments – distinct department values."""
    try:
        service = _get_service()
        departments = service.get_departments()
        return jsonify({"success": True, "data": departments})
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("/upload", methods=["POST"])
def upload_csv():
    """
    POST /api/employees/upload
    Multipart form field: file (CSV)
    Inserts only new employee_id values; skips duplicates.
    """
    if "file" not in request.files:
        return jsonify({"success": False, "error": "No file provided."}), 400

    uploaded = request.files["file"]
    if not uploaded.filename:
        return jsonify({"success": False, "error": "Empty filename."}), 400

    if not uploaded.filename.lower().endswith(".csv"):
        return jsonify({"success": False, "error": "Only CSV files are allowed."}), 400

    try:
        content = uploaded.read()
        if not content:
            return jsonify({"success": False, "error": "File is empty."}), 400

        service = _get_service()
        result = service.process_csv_upload(content)
        return jsonify({"success": True, **result})
    except ValueError as exc:
        return jsonify({"success": False, "error": str(exc)}), 400
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("/<employee_id>", methods=["PUT"])
def update_employee(employee_id: str):
    """
    PUT /api/employees/<employee_id>
    JSON body: employee_name, department, email, joining_date
    """
    body = request.get_json(silent=True)
    if not body or not isinstance(body, dict):
        return jsonify({"success": False, "error": "JSON body required."}), 400

    try:
        service = _get_service()
        result = service.update_employee(employee_id, body)
        return jsonify({"success": True, **result})
    except ValueError as exc:
        error_msg = str(exc)
        status = 404 if "not found" in error_msg.lower() else 400
        return jsonify({"success": False, "error": error_msg}), status
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("/<employee_id>", methods=["DELETE"])
def delete_employee(employee_id: str):
    """DELETE /api/employees/<employee_id> – remove employee from BigQuery."""
    try:
        service = _get_service()
        result = service.delete_employee(employee_id)
        return jsonify({"success": True, **result})
    except ValueError as exc:
        error_msg = str(exc)
        status = 404 if "not found" in error_msg.lower() else 400
        return jsonify({"success": False, "error": error_msg}), status
    except RuntimeError as exc:
        return jsonify({"success": False, "error": str(exc)}), 500
    except Exception as exc:
        return jsonify({"success": False, "error": f"Unexpected error: {exc}"}), 500


@employees_bp.route("/health", methods=["GET"])
def health():
    """GET /api/employees/health – lightweight health check."""
    return jsonify({"success": True, "status": "ok"})
