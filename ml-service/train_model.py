"""
Train Random Forest model on StressLevelDataset.csv for stress level prediction.
Run: python train_model.py
"""
import os
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "StressLevelDataset.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

def main():
    df = pd.read_csv(DATA_PATH)
    X = df.drop(columns=["stress_level"])
    y = df["stress_level"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=12)
    model.fit(X_train, y_train)

    score = model.score(X_test, y_test)
    print(f"Model accuracy: {score:.2%}")

    bundle = {
        "model": model,
        "columns": list(X.columns),
    }
    joblib.dump(bundle, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

if __name__ == "__main__":
    main()
