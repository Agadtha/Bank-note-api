from flask import Flask, jsonify, render_template, request
import joblib
import pandas as pd
from flask_cors import CORS

app = Flask(__name__)

CORS(app)

model = joblib.load("model.pkl")
scaler = joblib.load("scaler.pkl")

FEATURES = ["variance", "skewness", "curtosis", "entropy"]


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/health")
def health():
    return jsonify(status="ok")


@app.post("/predict")
def predict():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify(error="Body harus berupa JSON"), 400

    missing = [f for f in FEATURES if f not in data]
    if missing:
        return jsonify(error=f"Field kurang: {missing}"), 400

    try:
        X = pd.DataFrame([[float(data[f]) for f in FEATURES]], columns=FEATURES)
    except (TypeError, ValueError):
        return jsonify(error="Semua field harus berupa angka"), 400

    X_scaled = scaler.transform(X)
    pred = int(model.predict(X_scaled)[0])
    proba = model.predict_proba(X_scaled)[0].tolist()

    return jsonify(prediction=pred, probabilities=proba)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
