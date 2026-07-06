from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from database.db import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False, default="Admin")
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}


class Student(db.Model):
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    rollNo = db.Column(db.String(50), unique=True, nullable=False)
    branch = db.Column(db.String(100), nullable=False)
    semester = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120))
    imageFolder = db.Column(db.String(255))
    faceRegistered = db.Column(db.Boolean, default=False)
    label_id = db.Column(db.Integer, unique=True)  # numeric id used by LBPH recognizer
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    attendances = db.relationship("Attendance", backref="student", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "rollNo": self.rollNo,
            "branch": self.branch,
            "semester": self.semester,
            "email": self.email,
            "imageFolder": self.imageFolder,
            "faceRegistered": self.faceRegistered,
        }


class Attendance(db.Model):
    __tablename__ = "attendance"

    id = db.Column(db.Integer, primary_key=True)
    studentId = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=False)
    date = db.Column(db.String(10), nullable=False)  # YYYY-MM-DD
    time = db.Column(db.String(8), nullable=False)  # HH:MM:SS
    status = db.Column(db.String(20), default="Present")

    def to_dict(self):
        return {
            "id": self.id,
            "studentId": self.studentId,
            "studentName": self.student.name if self.student else None,
            "rollNo": self.student.rollNo if self.student else None,
            "branch": self.student.branch if self.student else None,
            "date": self.date,
            "time": self.time,
            "status": self.status,
        }
