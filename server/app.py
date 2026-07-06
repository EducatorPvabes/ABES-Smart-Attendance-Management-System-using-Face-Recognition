from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database.db import db
from database.models import User

from routes.auth_routes import auth_bp
from routes.student_routes import student_bp
from routes.face_routes import face_bp
from routes.attendance_routes import attendance_bp
from routes.report_routes import report_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}}, supports_credentials=True)

    db.init_app(app)
    JWTManager(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(face_bp)
    app.register_blueprint(attendance_bp)
    app.register_blueprint(report_bp)

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "message": "ABES Smart Attendance API running"})

    with app.app_context():
        db.create_all()
        _seed_admin()

    return app


def _seed_admin():
    """Create a default admin user on first run, if none exists."""
    if not User.query.filter_by(email=Config.ADMIN_EMAIL).first():
        admin = User(name="Admin", email=Config.ADMIN_EMAIL)
        admin.set_password(Config.ADMIN_PASSWORD)
        db.session.add(admin)
        db.session.commit()
        print(f"[SETUP] Default admin created -> email: {Config.ADMIN_EMAIL} | password: {Config.ADMIN_PASSWORD}")


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
