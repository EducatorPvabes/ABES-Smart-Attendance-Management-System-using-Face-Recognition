import os
import json
import base64
import numpy as np
import cv2

from config import Config

FACE_CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")


def ensure_dirs():
    os.makedirs(Config.DATASET_DIR, exist_ok=True)
    os.makedirs(Config.TRAINER_DIR, exist_ok=True)
    os.makedirs(Config.UPLOADS_DIR, exist_ok=True)


def decode_base64_image(base64_str):
    """Decode a base64 data-URL (from webcam) into an OpenCV BGR image."""
    if "," in base64_str:
        base64_str = base64_str.split(",")[1]
    img_bytes = base64.b64decode(base64_str)
    np_arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    return img


def detect_largest_face(gray_img):
    faces = FACE_CASCADE.detectMultiScale(gray_img, scaleFactor=1.2, minNeighbors=5, minSize=(80, 80))
    if len(faces) == 0:
        return None
    # pick the largest face detected
    faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
    return faces[0]


def save_face_image(student_id, image_b64, image_index):
    """Detect a face in the given frame and save the cropped grayscale face to dataset/<student_id>/."""
    ensure_dirs()
    img = decode_base64_image(image_b64)
    if img is None:
        return {"success": False, "message": "Invalid image data"}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face = detect_largest_face(gray)
    if face is None:
        return {"success": False, "message": "No face detected in frame"}

    x, y, w, h = face
    face_crop = cv2.resize(gray[y:y + h, x:x + w], (200, 200))

    student_folder = os.path.join(Config.DATASET_DIR, str(student_id))
    os.makedirs(student_folder, exist_ok=True)
    filename = os.path.join(student_folder, f"{image_index}.jpg")
    cv2.imwrite(filename, face_crop)

    saved_count = len([f for f in os.listdir(student_folder) if f.endswith(".jpg")])
    return {"success": True, "savedCount": saved_count, "folder": student_folder}


def train_model():
    """Train an LBPH face recognizer using all images saved in dataset/<student_id>/*.jpg"""
    ensure_dirs()
    recognizer = cv2.face.LBPHFaceRecognizer_create()

    faces = []
    labels = []
    label_map = {}  # label_id (int) -> student_id (int, as stored in folder name)

    if not os.path.exists(Config.DATASET_DIR):
        return {"success": False, "message": "No dataset found"}

    student_folders = [f for f in os.listdir(Config.DATASET_DIR)
                        if os.path.isdir(os.path.join(Config.DATASET_DIR, f))]

    if not student_folders:
        return {"success": False, "message": "No registered faces found. Please capture images first."}

    for idx, student_id_str in enumerate(sorted(student_folders, key=lambda s: int(s))):
        student_folder = os.path.join(Config.DATASET_DIR, student_id_str)
        label_map[idx] = int(student_id_str)
        for img_name in os.listdir(student_folder):
            if not img_name.endswith(".jpg"):
                continue
            img_path = os.path.join(student_folder, img_name)
            img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
            if img is None:
                continue
            faces.append(img)
            labels.append(idx)

    if len(faces) == 0:
        return {"success": False, "message": "No valid face images to train on"}

    recognizer.train(faces, np.array(labels))
    recognizer.save(Config.TRAINER_FILE)

    with open(Config.LABELS_FILE, "w") as f:
        json.dump(label_map, f)

    return {"success": True, "trainedOn": len(faces), "students": len(student_folders)}


def recognize_face(image_b64):
    """Given a base64 frame, detect + recognize the face. Returns student_id + confidence or None."""
    if not os.path.exists(Config.TRAINER_FILE) or not os.path.exists(Config.LABELS_FILE):
        return {"success": False, "message": "Model not trained yet. Please train the model first."}

    recognizer = cv2.face.LBPHFaceRecognizer_create()
    recognizer.read(Config.TRAINER_FILE)

    with open(Config.LABELS_FILE) as f:
        label_map = {int(k): v for k, v in json.load(f).items()}

    img = decode_base64_image(image_b64)
    if img is None:
        return {"success": False, "message": "Invalid image data"}

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face = detect_largest_face(gray)
    if face is None:
        return {"success": False, "message": "No face detected"}

    x, y, w, h = face
    face_crop = cv2.resize(gray[y:y + h, x:x + w], (200, 200))

    label, confidence = recognizer.predict(face_crop)
    # LBPH: LOWER confidence value = better match
    if confidence > Config.RECOGNITION_CONFIDENCE_THRESHOLD:
        return {"success": False, "message": "Face not recognized (no confident match)", "confidence": confidence}

    student_id = label_map.get(label)
    if student_id is None:
        return {"success": False, "message": "Unmapped label"}

    return {"success": True, "studentId": student_id, "confidence": round(float(confidence), 2)}
