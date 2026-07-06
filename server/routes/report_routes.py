from datetime import datetime
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required

from database.models import Attendance, Student
from utils.export_utils import to_csv_bytes, to_excel_bytes

report_bp = Blueprint("reports", __name__, url_prefix="/api/reports")


def _filtered_records():
    report_type = request.args.get("type", "daily")  # daily | monthly | branch
    date = request.args.get("date")
    month = request.args.get("month")  # YYYY-MM
    branch = request.args.get("branch")

    query = Attendance.query
    if report_type == "daily" and date:
        query = query.filter(Attendance.date == date)
    elif report_type == "monthly" and month:
        query = query.filter(Attendance.date.like(f"{month}%"))

    records = query.order_by(Attendance.date.desc(), Attendance.time.desc()).all()

    if branch:
        records = [r for r in records if r.student and r.student.branch == branch]

    return records


@report_bp.route("", methods=["GET"])
@jwt_required()
def get_report():
    records = _filtered_records()
    return jsonify({"success": True, "count": len(records), "records": [r.to_dict() for r in records]})


@report_bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    total_students = Student.query.count()
    today = datetime.now().strftime("%Y-%m-%d")
    today_present = Attendance.query.filter_by(date=today).count()
    percentage = round((today_present / total_students) * 100, 1) if total_students else 0

    recent = Attendance.query.order_by(Attendance.id.desc()).limit(10).all()

    # last 7 days trend
    from datetime import timedelta
    trend = []
    for i in range(6, -1, -1):
        d = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
        count = Attendance.query.filter_by(date=d).count()
        trend.append({"date": d, "count": count})

    # branch-wise distribution
    branches = {}
    for s in Student.query.all():
        branches[s.branch] = branches.get(s.branch, 0) + 1
    branch_dist = [{"branch": k, "count": v} for k, v in branches.items()]

    return jsonify({
        "success": True,
        "totalStudents": total_students,
        "todayAttendance": today_present,
        "attendancePercentage": percentage,
        "recentAttendance": [r.to_dict() for r in recent],
        "weeklyTrend": trend,
        "branchDistribution": branch_dist,
    })


@report_bp.route("/export/csv", methods=["GET"])
@jwt_required()
def export_csv():
    records = [r.to_dict() for r in _filtered_records()]
    buf = to_csv_bytes(records)
    return send_file(buf, mimetype="text/csv", as_attachment=True, download_name="attendance_report.csv")


@report_bp.route("/export/excel", methods=["GET"])
@jwt_required()
def export_excel():
    records = [r.to_dict() for r in _filtered_records()]
    buf = to_excel_bytes(records)
    return send_file(
        buf,
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        as_attachment=True,
        download_name="attendance_report.xlsx",
    )
