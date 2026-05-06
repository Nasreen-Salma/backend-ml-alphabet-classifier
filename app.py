from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np
from PIL import Image
import io
import base64
import os
import model_train

app = FastAPI(title="AlphaDetect API")

# Enable CORS for all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model on startup
MODEL_PATH = 'model.pkl'
model = None

@app.on_event("startup")
def load_model():
    global model
    if not os.path.exists(MODEL_PATH):
        print("Model not found. Initializing automatic training...")
        model_train.train()
    
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print("Model loaded successfully.")
    else:
        print("Failed to load or train model.")

class PredictRequest(BaseModel):
    image: str  # Base64 encoded image

@app.get("/")
def read_root():
    return {"message": "AlphaDetect API is running"}

@app.post("/predict")
async def predict(request: PredictRequest):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")

    try:
        # Decode base64 image
        header, encoded = request.image.split(",", 1) if "," in request.image else ("", request.image)
        image_data = base64.b64decode(encoded)
        img = Image.open(io.BytesIO(image_data)).convert('L') # Convert to grayscale
        
        # Resize to 28x28 (EMNIST standard)
        img = img.resize((28, 28))
        
        # Convert to numpy array and normalize
        # EMNIST data is usually 0-255. MLP expects similar.
        # Orientation note: EMNIST images are often transposed or flipped.
        # For simple canvas drawing, we might need a transpose.
        img_array = np.array(img).astype(float)
        
        # Flatten for the model (28x28 -> 784)
        img_array = img_array.reshape(1, -1)
        
        # Predict
        prediction_idx = model.predict(img_array)[0]
        # Map back to letter (0 -> A, 1 -> B, ...)
        prediction = chr(ord('A') + int(prediction_idx))
        
        # Get confidence (if MLP supports it)
        try:
            probabilities = model.predict_proba(img_array)[0]
            confidence = float(np.max(probabilities))
        except:
            confidence = 1.0

        return {
            "prediction": prediction,
            "confidence": confidence
        }

    except Exception as e:
        print(f"Prediction error: {e}")
        raise HTTPException(status_code=400, detail=f"Invalid image data: {str(e)}")

# For serving static files in production
from fastapi.staticfiles import StaticFiles
if os.path.exists("dist"):
    app.mount("/", StaticFiles(directory="dist", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 3000))
    uvicorn.run(app, host="0.0.0.0", port=port)
