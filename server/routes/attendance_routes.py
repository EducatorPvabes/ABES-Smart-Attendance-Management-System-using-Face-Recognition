from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required

from database.db import db
from database.models import Student, Attendance
from services import face_service

attendance_bp = Blueprint("attendance", __name__, url_prefix="/api/attendance")


@attendance_bp.route("/recognize", methods=["POST"])
@jwt_required()
def recognize():
    data = request.get_json() or {}
    image = data.get("image")
    if not image:
        return jsonify({"success": False, "message": "image is required"}), 400

    result = face_service.recognize_face(image)
    if not result["success"]:
        return jsonify(result), 200  # not an error, just no match this frame

    student = Student.query.get(result["studentId"])
    if not student:
        return jsonify({"success": False, "message": "Recognized student no longer exists"}), 404

    today = datetime.now().strftime("%Y-%m-%d")
    now_time = datetime.now().strftime("%H:%M:%S")

    # Duplicate detection: only mark once per student per day
    existing = Attendance.query.filter_by(studentId=student.id, date=today).first()
    if existing:
        return jsonify({
            "success": True,
            "duplicate": True,
            "message": f"{student.name} already marked present today at {existing.time}",
            "student": student.to_dict(),
        })

    record = Attendance(studentId=student.id, date=today, time=now_time, status="Present")
    db.session.add(record)
    db.session.commit()

    return jsonify({
        "success": True,
        "duplicate": False,
        "message": f"Attendance marked for {student.name}",
        "student": student.to_dict(),
        "attendance": record.to_dict(),
        "confidence": result["confidence"],
    })


@attendance_bp.route("", methods=["GET"])
@jwt_required()
def get_attendance():
    date = request.args.get("date")
    student_id = request.args.get("studentId")

    query = Attendance.query
    if date:
        query = query.filter_by(date=date)
    if student_id:
        query = query.filter_by(studentId=student_id)

    records = query.order_by(Attendance.id.desc()).all()
    return jsonify({"success": True, "attendance": [r.to_dict() for r in records]})


@attendance_bp.route("/mark-manual", methods=["POST"])
@jwt_required()
def mark_manual():
    """Fallback: allow manual attendance marking if camera/recognition isn't available."""
    data = request.get_json() or {}
    student_id = data.get("studentId")
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found"}), 404

    today = datetime.now().strftime("%Y-%m-%d")
    now_time = datetime.now().strftime("%H:%M:%S")

    existing = Attendance.query.filter_by(studentId=student.id, date=today).first()
    if existing:
        return jsonify({"success": False, "message": "Already marked present today"}), 409

    record = Attendance(studentId=student.id, date=today, time=now_time, status="Present")
    db.session.add(record)
    db.session.commit()
    return jsonify({"success": True, "attendance": record.to_dict()})
