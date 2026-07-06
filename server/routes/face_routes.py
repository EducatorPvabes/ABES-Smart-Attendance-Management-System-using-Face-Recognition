from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from database.db import db
from database.models import Student
from services import face_service
from config import Config

face_bp = Blueprint("face", __name__, url_prefix="/api")


@face_bp.route("/capture", methods=["POST"])
@jwt_required()
def capture():
    data = request.get_json() or {}
    student_id = data.get("studentId")
    image = data.get("image")
    image_index = data.get("imageIndex", 0)

    if not student_id or not image:
        return jsonify({"success": False, "message": "studentId and image are required"}), 400

    student = Student.query.get(student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found"}), 404

    result = face_service.save_face_image(student_id, image, image_index)
    if not result["success"]:
        return jsonify(result), 422

    if result["savedCount"] >= Config.IMAGES_PER_STUDENT and not student.faceRegistered:
        student.faceRegistered = True
        student.imageFolder = result["folder"]
        db.session.commit()

    return jsonify({
        "success": True,
        "savedCount": result["savedCount"],
        "target": Config.IMAGES_PER_STUDENT,
        "complete": result["savedCount"] >= Config.IMAGES_PER_STUDENT,
    })


@face_bp.route("/train", methods=["POST"])
@jwt_required()
def train():
    result = face_service.train_model()
    status = 200 if result["success"] else 422
    return jsonify(result), status
