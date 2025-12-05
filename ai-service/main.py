from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv

from sentiment.analyzer import SentimentAnalyzer
from nlp.processor import NLPProcessor

load_dotenv()

app = FastAPI(title="AI Service for Educational Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sentiment_analyzer = SentimentAnalyzer()
nlp_processor = NLPProcessor()


class TextInput(BaseModel):
    text: str
    language: Optional[str] = "en"


class SentimentRequest(BaseModel):
    texts: List[str]
    language: Optional[str] = "en"


class ExamAnalysisRequest(BaseModel):
    responses: List[dict]
    exam_type: str


@app.get("/")
async def root():
    return {"message": "AI Service for Educational Platform", "status": "running"}


@app.post("/sentiment/analyze")
async def analyze_sentiment(request: SentimentRequest):
    try:
        results = []
        for text in request.texts:
            sentiment = sentiment_analyzer.analyze(text, request.language)
            results.append({
                "text": text,
                "sentiment": sentiment
            })
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/nlp/process")
async def process_text(input: TextInput):
    try:
        result = nlp_processor.process(input.text, input.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/exam/analyze-emotions")
async def analyze_exam_emotions(request: ExamAnalysisRequest):
    try:
        emotions = []
        for response in request.responses:
            if "text" in response:
                emotion = sentiment_analyzer.detect_emotion(response["text"])
                emotions.append({
                    "response_id": response.get("id"),
                    "emotion": emotion
                })
        return {"emotions": emotions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

