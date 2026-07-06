import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "abes-smart-attendance-secret-key")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'attendance.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "abes-jwt-secret-key")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=12)

    DATASET_DIR = os.path.join(BASE_DIR, "dataset")
    TRAINER_DIR = os.path.join(BASE_DIR, "trainer")
    UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
    TRAINER_FILE = os.path.join(TRAINER_DIR, "trainer.yml")
    LABELS_FILE = os.path.join(TRAINER_DIR, "labels.json")

    IMAGES_PER_STUDENT = 50
    RECOGNITION_CONFIDENCE_THRESHOLD = 65  # lower LBPH distance = better match

    # Default admin (auto-created on first run)
    ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@abes.ac.in")
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Admin@123")

    CORS_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174"]