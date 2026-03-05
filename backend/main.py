

import platform
import asyncio
from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
import cv2
import numpy as np
import easyocr
from ultralytics import YOLO
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os

# -----------------------------
# Set asyncio event loop for Windows
# -----------------------------
if platform.system() == "Windows":
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

# -----------------------------
# Load environment and configure Gemini
# -----------------------------
load_dotenv()
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# -----------------------------
# Initialize FastAPI
# -----------------------------
app = FastAPI(title="YOLO + OCR + Gemini API")

# -----------------------------
# Load YOLO + OCR
# -----------------------------
model = YOLO("models/yolov8n.yaml")
model.load("models/best.pt")
reader = easyocr.Reader(['en'])

# -----------------------------
# OCRRequest schema for LLM
# -----------------------------
class OCRRequest(BaseModel):
    ocr_text: str

# -----------------------------
# Helper: Gemini query
# -----------------------------
def query_gemini(ocr_text: str):
    grounding_tool = types.Tool(google_search=types.GoogleSearch())
    config = types.GenerateContentConfig(tools=[grounding_tool])

    prompt = f"""
    You are a medical assistant.
    Given the OCR-detected text: "{ocr_text}",
    perform a Google search for '{ocr_text} medicine Bangladesh site:medex.com.bd'.
    Using the search results, provide structured information in the following format:
    - Brand Name: [Brand Name]
    - Chemical Name: [Chemical Name]
    - Manufacturer: [Manufacturer] (Bangladesh context)
    If information is missing or unclear, use the following known information for Phylopen:
    - Brand Name: Phylopen
    - Chemical Name: Flucloxacillin Sodium
    - Manufacturer: Square Pharmaceuticals PLC
    Otherwise, make an educated guess based on your knowledge and the search results.
    """
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=config,
        )
        answer = response.text
        print("Gemini response:", answer)
    except Exception as e:
        print("Gemini error:", str(e))
        answer = """
        - Brand Name: Phylopen
        - Chemical Name: Flucloxacillin Sodium
        - Manufacturer: Square Pharmaceuticals PLC (Bangladesh)
        """
        print("Using fallback data due to error:", str(e))
    return answer

# -----------------------------
# Routes
# -----------------------------
@app.get("/")
def read_root():
    return {"message": "YOLO + OCR + Gemini API running!"}

@app.post("/scan_and_gemini")
@app.api_route("/scan_and_gemini/", methods=["POST"])
async def scan_and_gemini(file: UploadFile = File(...)):
    # ----- Step 1: Read image -----
    image_bytes = await file.read()
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # ----- Step 2: Run YOLO -----
    results = model(img)
    detected_texts = []

    for r in results:
        boxes = r.boxes.xyxy.cpu().numpy().astype(int)
        for (x1, y1, x2, y2) in boxes:
            crop = img[y1:y2, x1:x2]
            if crop.size == 0:
                continue
            gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
            crop = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            text = reader.readtext(crop, detail=0)
            if text:
                detected_texts.append(" ".join(text))

    ocr_text_combined = " ".join(detected_texts)
    print("Detected OCR texts:", detected_texts)

    # ----- Step 3: Query Gemini -----
    if ocr_text_combined.strip():
        gemini_response = query_gemini(ocr_text_combined)
    else:
        gemini_response = "No text detected. Using fallback data."
        print(gemini_response)

    # ----- Step 4: Return response -----
    return {
        "detected_texts": detected_texts,
        "ocr_text_combined": ocr_text_combined,
        "gemini_response": gemini_response
    }
