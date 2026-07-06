# ABES Smart Attendance Management System (Face Recognition)

Full-stack project: **React + Material UI** frontend, **Flask (Python)** backend,
**OpenCV** based face detection & recognition (Haar Cascade + LBPH), **SQLite** database,
**JWT authentication**.

> Note on face recognition engine: instead of `dlib`/`face_recognition` (which is very
> painful to install on Windows — needs Visual Studio Build Tools + CMake), this project
> uses **OpenCV's built-in LBPH recognizer**. It installs with a single `pip install`,
> works fully offline, and is good enough for a classroom/project-scale attendance system.

---

## 1. Prerequisites (install these first)

| Tool | Version | Download |
|---|---|---|
| Python | 3.10 or 3.11 (recommended) | https://www.python.org/downloads/ |
| Node.js | 18 LTS or newer | https://nodejs.org/ |
| A webcam | built-in or USB | — |
| VS Code (optional but recommended) | latest | https://code.visualstudio.com/ |

**Windows users:** while installing Python, tick the checkbox **"Add Python to PATH"**.

Check installs by opening a terminal (Command Prompt / PowerShell / Terminal) and running:
```bash
python --version
node --version
npm --version
```

---

## 2. Project Structure

```
abes-attendance-system/
├── server/          → Flask backend (API + face recognition + database)
└── client/           → React frontend (Vite + Material UI)
```

---

## 3. Backend Setup (Flask API)

Open a terminal **inside the `server` folder**:

```bash
cd server

# 1. Create a virtual environment (keeps dependencies isolated)
python -m venv venv

# 2. Activate it
# Windows (Command Prompt):
venv\Scripts\activate
# Windows (PowerShell):
venv\Scripts\Activate.ps1
# Mac / Linux:
source venv/bin/activate

# 3. Install all required packages
pip install -r requirements.txt

# 4. Run the server
python app.py
```

If everything works, you'll see:
```
[SETUP] Default admin created -> email: admin@abes.ac.in | password: Admin@123
 * Running on http://127.0.0.1:5000
```

The API is now live at **http://localhost:5000**. Keep this terminal open.

**Default login:**
- Email: `admin@abes.ac.in`
- Password: `Admin@123`

(You can change these in `server/config.py` before first run, or directly in the database afterwards.)

### Troubleshooting backend install
- `pip install` fails on `opencv-contrib-python` → upgrade pip first: `python -m pip install --upgrade pip`
- `ModuleNotFoundError` → make sure the virtual environment is **activated** (you should see `(venv)` in your terminal prompt) before running `python app.py`.
- Port 5000 already in use → close any other app using it, or edit the last line of `app.py` to use a different port (e.g. `port=5001`) and update `client/.env`'s `VITE_API_URL` accordingly.

---

## 4. Frontend Setup (React)

Open a **new, second terminal** (keep the backend terminal running) **inside the `client` folder**:

```bash
cd client

# 1. Copy the environment example file
# Windows:
copy .env.example .env
# Mac/Linux:
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

You'll see something like:
```
  VITE ready
  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser (Chrome recommended — it handles webcam permissions best) and log in with the default admin credentials above.

**Important:** your browser will ask for camera permission on the Attendance / Register Face pages — click **Allow**.

---

## 5. How to Use the App (end-to-end flow)

1. **Login** at `/login` with the default admin account.
2. **Students → Add Student** — add a student's name, roll number, branch, semester.
3. **Capture Face** page — select that student from the dropdown, click **"Capture 50 Images"**, and slowly move your head slightly while the camera captures. Wait until it says all images are captured.
4. Click **"Train AI Model"** — this builds the recognition model (`server/trainer/trainer.yml`) from all registered students' images.
5. **Attendance** page — click **"Start Camera"**. When a registered face is recognized, attendance is marked automatically (once per student per day — duplicate marking is prevented).
6. **Dashboard** — see live stats, weekly trend chart, branch-wise pie chart, recent attendance.
7. **Reports** — filter by daily/monthly/branch, view records + chart, and export as **CSV** or **Excel**.

> Repeat steps 3–4 for every student you add. Re-run "Train AI Model" any time you add a new student or re-capture images.

---

## 6. Building for Production (optional)

```bash
cd client
npm run build
```
This creates a `client/dist` folder with static files you can deploy to any static host (Netlify, Vercel, Nginx, etc.), pointed at your deployed Flask API URL via `VITE_API_URL`.

For the backend in production, use a proper WSGI server instead of the Flask dev server, e.g.:
```bash
pip install gunicorn   # Mac/Linux only, use waitress on Windows
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

---

## 7. Tech Stack Summary

**Frontend:** React 18, Vite, Material UI (MUI) + MUI DataGrid, React Router, Axios, Recharts, react-webcam, react-toastify

**Backend:** Flask, Flask-SQLAlchemy (SQLite), Flask-JWT-Extended, Flask-CORS, OpenCV (opencv-contrib-python), Pandas + Openpyxl (report export)

**Database:** SQLite (file-based, zero setup — `server/attendance.db` is auto-created on first run)

---

## 8. Common Issues

| Problem | Fix |
|---|---|
| "Network Error" in the app | Backend not running — start `python app.py` in the `server` folder |
| Camera not opening | Check browser camera permissions; use Chrome/Edge; make sure no other app is using the webcam |
| "No face detected" during capture | Ensure good lighting, face the camera directly, stay ~1–2 feet from the webcam |
| "Model not trained yet" on Attendance page | Go to Capture Face page and click "Train AI Model" after registering at least one student |
| CORS errors in browser console | Confirm `client/.env`'s `VITE_API_URL` matches the backend URL/port |

---

Built as a full working reference implementation of the ABES Smart Attendance Management
System spec (Auth, Dashboard, Student Management, Face Registration, Attendance, Reports).
