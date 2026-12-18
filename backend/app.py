"""
HR Management System – Flask application entry point.
Serves REST API and (in production) the React static build.
"""
from flask import Flask, send_from_directory
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS

from config import CORS_ORIGINS, DEBUG
from routes.employees import employees_bp

# React production build (copied here before GAE deploy)
STATIC_FOLDER = Path(__file__).parent / "static"


def create_app() -> Flask:
    """Application factory."""
    app = Flask(__name__, static_folder="static", static_url_path="")
    app.config["DEBUG"] = DEBUG

    # Enable CORS for local React dev and configured production origins
    CORS(
        app,
        resources={r"/api/*": {"origins": [o.strip() for o in CORS_ORIGINS if o.strip()]}},
        supports_credentials=True,
    )

    app.register_blueprint(employees_bp)

    @app.route("/api/health", methods=["GET"])
    def api_health():
        """Root API health check."""
        return jsonify({"success": True, "service": "hr-management-api"})

    # Serve React SPA in production when static build exists
    if STATIC_FOLDER.is_dir():

        @app.route("/", defaults={"path": ""})
        @app.route("/<path:path>")
        def serve_spa(path: str):
            """Serve index.html for client-side routes; static assets otherwise."""
            if path and (STATIC_FOLDER / path).is_file():
                return send_from_directory(STATIC_FOLDER, path)
            return send_from_directory(STATIC_FOLDER, "index.html")

    return app


app = create_app()


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8080))
    app.run(host="0.0.0.0", port=port, debug=DEBUG)
