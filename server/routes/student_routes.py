from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import or_

from database.db import db
from database.models import Student

student_bp = Blueprint("students", __name__, url_prefix="/api/students")


@student_bp.route("", methods=["GET"])
@jwt_required()
def get_students():
    search = request.args.get("search", "").strip()
    page = int(request.args.get("page", 1))
    limit = int(request.args.get("limit", 20))

    query = Student.query
    if search:
        like = f"%{search}%"
        query = query.filter(or_(Student.name.ilike(like), Student.rollNo.ilike(like), Student.branch.ilike(like)))

    total = query.count()
    students = query.order_by(Student.id.desc()).offset((page - 1) * limit).limit(limit).all()

    return jsonify({
        "success": True,
        "total": total,
        "page": page,
        "limit": limit,
        "students": [s.to_dict() for s in students],
    })


@student_bp.route("/<int:student_id>", methods=["GET"])
@jwt_required()
def get_student(student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found"}), 404
    return jsonify({"success": True, "student": student.to_dict()})


@student_bp.route("", methods=["POST"])
@jwt_required()
def create_student():
    data = request.get_json() or {}
    required = ["name", "rollNo", "branch", "semester"]
    for field in required:
        if not data.get(field):
            return jsonify({"success": False, "message": f"{field} is required"}), 400

    if Student.query.filter_by(rollNo=data["rollNo"]).first():
        return jsonify({"success": False, "message": "Roll number already exists"}), 409

    for attempt in range(5):
        max_label = db.session.query(db.func.max(Student.label_id)).scalar()
        next_label = 0 if max_label is None else max_label + 1

        student = Student(
            name=data["name"],
            rollNo=data["rollNo"],
            branch=data["branch"],
            semester=data["semester"],
            email=data.get("email", ""),
            label_id=next_label,
        )
        db.session.add(student)
        try:
            db.session.commit()
            return jsonify({"success": True, "student": student.to_dict()}), 201
        except Exception:
            db.session.rollback()
            continue

    return jsonify({"success": False, "message": "Could not save student, please try again"}), 500


@student_bp.route("/<int:student_id>", methods=["PUT"])
@jwt_required()
def update_student(student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found"}), 404

    data = request.get_json() or {}
    for field in ["name", "branch", "semester", "email"]:
        if field in data:
            setattr(student, field, data[field])

    if "rollNo" in data and data["rollNo"] != student.rollNo:
        if Student.query.filter_by(rollNo=data["rollNo"]).first():
            return jsonify({"success": False, "message": "Roll number already exists"}), 409
        student.rollNo = data["rollNo"]

    db.session.commit()
    return jsonify({"success": True, "student": student.to_dict()})


@student_bp.route("/<int:student_id>", methods=["DELETE"])
@jwt_required()
def delete_student(student_id):
    student = Student.query.get(student_id)
    if not student:
        return jsonify({"success": False, "message": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()
    return jsonify({"success": True, "message": "Student deleted"})