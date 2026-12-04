from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import datetime
import re

app = FastAPI(title="FinApp Analytics & AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CategorizeRequest(BaseModel):
    title: str
    amount: Optional[float] = 0.0

class TransactionItem(BaseModel):
    amount: float
    date: str

class ForecastRequest(BaseModel):
    transactions: List[TransactionItem]

CATEGORY_RULES = {
    "Food & Dining": ["mcdonald", "burger", "pizza", "starbucks", "coffee", "restaurant", "cafe", "grocery", "supermarket", "food", "subway"],
    "Transportation": ["uber", "lyft", "gas", "fuel", "shell", "metro", "bus", "train", "flight", "airline", "parking"],
    "Housing & Utilities": ["rent", "mortgage", "electric", "power", "water", "internet", "wifi", "bill", "cleaner"],
    "Entertainment": ["netflix", "spotify", "hulu", "cinema", "movie", "game", "steam", "playstation", "ticket"],
    "Shopping": ["amazon", "ebay", "walmart", "target", "nike", "apple", "clothing", "shoes", "store"],
    "Healthcare": ["pharmacy", "hospital", "doctor", "dental", "clinic", "medicine", "cvs", "walgreens"],
    "Income": ["salary", "payroll", "dividend", "freelance", "stripe", "bonus", "interest"],
}

@app.get("/")
def root():
    return {"status": "ok", "service": "finapp-ai-fastapi"}

@app.post("/categorize")
def categorize_expense(req: CategorizeRequest):
    t_lower = req.title.lower()
    for category, keywords in CATEGORY_RULES.items():
        for kw in keywords:
            if kw in t_lower:
                return {
                    "category": category,
                    "confidence": 0.94,
                    "matched_keyword": kw
                }
    return {"category": "General", "confidence": 0.50, "matched_keyword": None}

@app.post("/forecast")
def cashflow_forecast(req: ForecastRequest):
    if not req.transactions:
        # Default projection
        today = datetime.date.today()
        forecast = []
        balance = 1000.0
        for i in range(1, 31):
            day = today + datetime.timedelta(days=i)
            balance -= 35.0  # estimated burn
            forecast.append({
                "date": day.strftime("%Y-%m-%d"),
                "projectedBalance": round(balance, 2)
            })
        return {"forecast": forecast, "algorithm": "default-linear"}

    # Calculate average daily net flow
    amounts = [t.amount for t in req.transactions]
    avg_flow = sum(amounts) / max(len(amounts), 1)
    
    current_estimate = sum(amounts)
    today = datetime.date.today()
    forecast = []
    
    for i in range(1, 31):
        day = today + datetime.timedelta(days=i)
        current_estimate += (avg_flow * 0.9)  # slight damping
        forecast.append({
            "date": day.strftime("%Y-%m-%d"),
            "projectedBalance": round(current_estimate, 2)
        })
        
    return {"forecast": forecast, "algorithm": "historical-moving-average"}

@app.post("/detect-anomalies")
def detect_anomalies(transactions: List[TransactionItem]):
    expenses = [abs(t.amount) for t in transactions if t.amount < 0]
    if not expenses:
        return {"anomalies": []}
    
    mean = sum(expenses) / len(expenses)
    threshold = mean * 2.5
    
    anomalies = [
        {"amount": t.amount, "date": t.date, "reason": f"Amount is > 2.5x higher than average expense ({round(mean, 2)})"}
        for t in transactions if abs(t.amount) > threshold
    ]
    return {"anomalies": anomalies, "average_expense": round(mean, 2)}

@app.post("/ocr-receipt")
async def ocr_receipt(file: UploadFile = File(...)):
    # Simulated robust OCR parser
    filename = file.filename.lower()
    merchant = "Store Merchant"
    total = 54.20
    category = "Shopping"

    if "coffee" in filename or "cafe" in filename:
        merchant = "Local Cafe"
        total = 8.50
        category = "Food & Dining"
    elif "grocery" in filename or "market" in filename:
        merchant = "City Supermarket"
        total = 73.40
        category = "Food & Dining"

    return {
        "merchant": merchant,
        "total": total,
        "date": datetime.date.today().strftime("%Y-%m-%d"),
        "category": category,
        "tax": round(total * 0.08, 2),
        "confidence": 0.91
    }
