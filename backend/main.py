# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
import torch.nn as nn
import numpy as np
import joblib

app = FastAPI()

# Allow React (localhost:5173) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Model definition (same as training) ──────────────────
class MySimpleNN(nn.Module):
    def __init__(self, num_features):
        super().__init__()
        self.network = nn.Sequential(
            nn.Linear(num_features, 128), nn.ReLU(),
            nn.Linear(128, 64),          nn.ReLU(),
            nn.Linear(64, 16),           nn.ReLU(),
            nn.Linear(16, 6)
        )
    def forward(self, x):
        return self.network(x)

# ─── Load model + scaler at startup (once, not per request) ─
checkpoint = torch.load('wine_model.pth', map_location='cpu')
model = MySimpleNN(num_features=checkpoint['num_features'])
model.load_state_dict(checkpoint['model_state_dict'])
model.eval()

scaler = joblib.load('scaler.pkl')

# ─── Input schema ─────────────────────────────────────────
class WineInput(BaseModel):
    fixed_acidity: float
    volatile_acidity: float
    citric_acid: float
    residual_sugar: float
    chlorides: float
    free_sulfur_dioxide: float
    total_sulfur_dioxide: float
    density: float
    ph: float
    sulphates: float
    alcohol: float

# ─── Predict endpoint ─────────────────────────────────────
@app.post("/predict")
def predict(wine: WineInput):
    raw = np.array([[
        wine.fixed_acidity, wine.volatile_acidity, wine.citric_acid,
        wine.residual_sugar, wine.chlorides, wine.free_sulfur_dioxide,
        wine.total_sulfur_dioxide, wine.density, wine.ph,
        wine.sulphates, wine.alcohol
    ]])

    scaled = scaler.transform(raw)
    tensor = torch.tensor(scaled, dtype=torch.float32)

    with torch.inference_mode():
        output = model(tensor)
        predicted_class = torch.argmax(output, dim=1).item()
        quality = predicted_class + 3  # 3–8

    return {
        "predicted_class": predicted_class,
        "quality": quality,
        "stars": "⭐" * quality
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)