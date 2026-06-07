# AI-Based Occupation-Adaptive Stress Level Prediction Web Application

A secure full-stack stress prediction system with Random Forest ML model, dynamic occupation-based questions, typing pattern analysis, and SMTP email notifications.

## Features

- **Authentication**: Register (bcrypt-hashed password), Login (JWT), protected routes
- **Profile Completion**: Mandatory profile with Name, Age (18–60), Gender, Occupation, Email
- **Dynamic Questions**: Occupation-specific questions for Student, IT Employee, Government Employee, Freelancer, Self Employed, Daily Wages Worker
- **Typing Pattern Analysis**: Extracts typing speed, keystroke consistency, pause timing, emotional tone → `typing_pattern_score` (1–5)
- **ML Prediction**: Random Forest model trained on `StressLevelDataset.csv`
- **Email Notification**: SMTP delivery of stress results
- **Stress History**: MongoDB storage with trend graph

## Prerequisites

- **Node.js** (v16+)
- **MongoDB** (local or Atlas)
- **Python 3.9+** (for ML service)
- **SMTP credentials** (Gmail, SendGrid, etc.) for email

## Quick Start

### 1. Install Node Dependencies

```bash
npm install
```

### 2. Train the ML Model (Required before first run)

```bash
cd ml-service
pip install -r requirements.txt
python train_model.py
cd ..
```

This creates `ml-service/model.pkl` from `ml-service/data/StressLevelDataset.csv`.

### 3. Configure Environment

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/stress_app
JWT_SECRET=your_secure_random_secret

# ML service (optional - defaults to localhost:8000)
ML_SERVICE_URL=http://127.0.0.1:8000/predict

# SMTP (optional - emails will be skipped if not set)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=no-reply@stressapp.com
```

### 4. Start MongoDB

Ensure MongoDB is running on `localhost:27017`, or use MongoDB Atlas and set `MONGO_URI` accordingly.

### 5. Start the ML Service (Terminal 1)

```bash
npm run ml
```

Or manually:

```bash
cd ml-service
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### 6. Start the Node Server (Terminal 2)

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

### 7. Open the Application

Navigate to **http://localhost:3000** in your browser.

## Navigation Flow

1. **Register** → Navigate to Login
2. **Login** →  
   - If profile incomplete → Profile Page  
   - If profile complete → Home Page
3. **Complete Profile** → Stress Assessment Page
4. **Stress Assessment** (11 dynamic questions + typing pattern) → Click **Predict Stress Level**
5. **Result** → ML prediction, save to MongoDB, send email, show Result Page
6. **Stress History** → View past results and trend graph

## API Endpoints

| Method | Endpoint        | Auth  | Description            |
|--------|-----------------|-------|------------------------|
| POST   | `/api/auth/register` | No   | Register user          |
| POST   | `/api/auth/login`    | No   | Login (returns JWT)    |
| GET    | `/api/profile`       | Yes  | Get profile            |
| POST   | `/api/profile`       | Yes  | Save profile           |
| POST   | `/api/assessment`    | Yes  | Submit assessment, predict |
| GET    | `/api/history`       | Yes  | Get stress history     |

## Project Structure

```
├── server/
│   ├── server.js           # Express entry
│   └── src/
│       ├── models/         # User, Profile, Assessment
│       ├── routes/         # auth, profile, assessment, history
│       ├── middleware/     # JWT auth
│       └── util/           # email (nodemailer)
├── ml-service/
│   ├── app.py              # FastAPI ML service
│   ├── train_model.py      # Random Forest training script
│   ├── data/
│   │   └── StressLevelDataset.csv
│   └── model.pkl           # Trained model (after train_model.py)
├── public/
│   ├── index.html
│   ├── script.js
│   └── styles.css
├── .env
└── package.json
```

## Troubleshooting

- **"Model file not found"**  
  Run `python train_model.py` inside `ml-service` first.

- **"Please register first"**  
  You must register before logging in.

- **Profile/Assessment blocked**  
  Complete your profile before accessing assessment.

- **Email not sending**  
  Configure SMTP variables in `.env`. The app continues to work without email; it only logs the error.
# new
# new
# relif
# relif
# relif
