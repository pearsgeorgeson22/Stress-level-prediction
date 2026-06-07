"""
ML Service: Random Forest stress prediction using StressLevelDataset-trained model.
Maps 11 assessment answers + typing_pattern_score to dataset features.
"""
import os
import joblib
import pandas as pd
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")


class PredictRequest(BaseModel):
    answers: list[int] = Field(..., description="11 question scores on 1–5 scale")
    typing_pattern_score: int = Field(..., ge=1, le=5)
    age: int
    occupation: str


class PredictResponse(BaseModel):
    predicted_label: str  # "0"=Low, "1"=Medium, "2"=High
    probabilities: dict


app = FastAPI(title="Stress Level ML Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_model():
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(f"Model file not found at {MODEL_PATH}. Run: python train_model.py")
    bundle = joblib.load(MODEL_PATH)
    return bundle["model"], bundle["columns"]


model, model_columns = load_model()


def map_answers_to_features(answers: list[int], typing_score: int, occupation: str) -> dict:
    """
    Map 11 assessment answers + typing_pattern_score to StressLevelDataset columns.
    Uses median-like defaults for features not directly collected.
    Dataset columns: anxiety_level, self_esteem, mental_health_history, depression,
    headache, blood_pressure, sleep_quality, breathing_problem, noise_level,
    living_conditions, safety, basic_needs, academic_performance, study_load,
    teacher_student_relationship, future_career_concerns, social_support,
    peer_pressure, extracurricular_activities, bullying
    """
    q = answers  # q[0]..q[10]
    mh = 1 if (len(q) > 1 and q[1] >= 3) else 0  # Q2 stress-related medical -> mental_health_history

    # Map our 11 questions to dataset features (scale 1-5 where applicable)
    data = {
        "anxiety_level": min(21, max(0, np.mean(q) * 4 + typing_score * 2)) if q else 12,
        "self_esteem": min(28, max(0, 28 - np.mean(q) * 4 - typing_score)) if q else 18,
        "mental_health_history": mh,
        "depression": min(27, max(0, np.mean(q[:7]) * 5)) if len(q) >= 7 else 12,
        "headache": q[0] if len(q) > 0 else 2,
        "blood_pressure": q[2] if len(q) > 2 else 2,
        "sleep_quality": q[3] if len(q) > 3 else 2,
        "breathing_problem": q[4] if len(q) > 4 else 2,
        "noise_level": q[8] if len(q) > 8 else 2,
        "living_conditions": q[8] if len(q) > 8 else 3,
        "safety": 3,
        "basic_needs": q[5] if len(q) > 5 else 2,
        "academic_performance": q[7] if len(q) > 7 and occupation == "Student" else 3,
        "study_load": q[8] if len(q) > 8 else 3,
        "teacher_student_relationship": q[10] if len(q) > 10 and occupation == "Student" else 3,
        "future_career_concerns": q[9] if len(q) > 9 else 3,
        "social_support": max(0, 5 - (q[10] if len(q) > 10 else 3)),  # invert work-life difficulty
        "peer_pressure": q[8] if len(q) > 8 else 3,
        "extracurricular_activities": max(0, 5 - q[6]) if len(q) > 6 else 2,  # exercise: higher=less stress
        "bullying": min(5, typing_score),
    }

    return data


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if len(req.answers) != 11:
        raise ValueError("Exactly 11 answers are required")

    data = map_answers_to_features(req.answers, req.typing_pattern_score, req.occupation)
    df = pd.DataFrame([data])

    for col in model_columns:
        if col not in df.columns:
            df[col] = 0

    df = df[model_columns]

    probs = model.predict_proba(df)[0]
    classes = model.classes_
    predicted_label = model.predict(df)[0]

    prob_dict = {str(cls): float(p) for cls, p in zip(classes, probs)}

    return PredictResponse(predicted_label=str(predicted_label), probabilities=prob_dict)


@app.get("/health")
def health():
    return {"status": "ok"}
