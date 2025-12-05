import os
import requests
from textblob import TextBlob
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from typing import Dict, Any

class SentimentAnalyzer:
    def __init__(self):
        self.vader = SentimentIntensityAnalyzer()
        self.hf_api_key = os.getenv("HF_API_KEY")
        self.hf_api_url = "https://api-inference.huggingface.co/models"
        
    def analyze(self, text: str, language: str = "en") -> Dict[str, Any]:
        """Analyze sentiment using multiple methods"""
        results = {
            "textblob": self._textblob_analyze(text),
            "vader": self._vader_analyze(text),
            "huggingface": None
        }
        
        # Try Hugging Face API if available
        if self.hf_api_key:
            try:
                if language == "ar":
                    model = "CAMeL-Lab/bert-base-arabic-camelbert-da-sentiment"
                else:
                    model = "cardiffnlp/twitter-roberta-base-sentiment-latest"
                results["huggingface"] = self._hf_analyze(text, model)
            except Exception as e:
                print(f"Hugging Face API error: {e}")
        
        # Aggregate results
        return self._aggregate_sentiment(results)
    
    def _textblob_analyze(self, text: str) -> Dict[str, float]:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        return {
            "polarity": polarity,
            "subjectivity": blob.sentiment.subjectivity,
            "label": "positive" if polarity > 0 else "negative" if polarity < 0 else "neutral"
        }
    
    def _vader_analyze(self, text: str) -> Dict[str, float]:
        scores = self.vader.polarity_scores(text)
        return {
            "compound": scores["compound"],
            "positive": scores["pos"],
            "negative": scores["neg"],
            "neutral": scores["neu"],
            "label": "positive" if scores["compound"] > 0.05 else "negative" if scores["compound"] < -0.05 else "neutral"
        }
    
    def _hf_analyze(self, text: str, model: str) -> Dict[str, Any]:
        """Call Hugging Face Inference API"""
        headers = {"Authorization": f"Bearer {self.hf_api_key}"}
        response = requests.post(
            f"{self.hf_api_url}/{model}",
            headers=headers,
            json={"inputs": text},
            timeout=10
        )
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) > 0:
                return data[0]
        return None
    
    def _aggregate_sentiment(self, results: Dict) -> Dict[str, Any]:
        """Aggregate results from multiple analyzers"""
        labels = []
        if results["textblob"]:
            labels.append(results["textblob"]["label"])
        if results["vader"]:
            labels.append(results["vader"]["label"])
        
        # Simple majority voting
        positive_count = labels.count("positive")
        negative_count = labels.count("negative")
        neutral_count = labels.count("neutral")
        
        if positive_count > negative_count and positive_count > neutral_count:
            final_label = "positive"
        elif negative_count > positive_count and negative_count > neutral_count:
            final_label = "negative"
        else:
            final_label = "neutral"
        
        return {
            "label": final_label,
            "confidence": max(positive_count, negative_count, neutral_count) / len(labels) if labels else 0,
            "details": results
        }
    
    def detect_emotion(self, text: str) -> Dict[str, Any]:
        """Detect emotions in text"""
        if self.hf_api_key:
            try:
                model = "j-hartmann/emotion-english-distilroberta-base"
                headers = {"Authorization": f"Bearer {self.hf_api_key}"}
                response = requests.post(
                    f"{self.hf_api_url}/{model}",
                    headers=headers,
                    json={"inputs": text},
                    timeout=10
                )
                if response.status_code == 200:
                    data = response.json()
                    if isinstance(data, list) and len(data) > 0:
                        emotions = data[0]
                        if isinstance(emotions, list):
                            # Get top emotion
                            top_emotion = max(emotions, key=lambda x: x.get("score", 0))
                            return {
                                "emotion": top_emotion.get("label", "unknown"),
                                "score": top_emotion.get("score", 0),
                                "all_emotions": emotions
                            }
            except Exception as e:
                print(f"Emotion detection error: {e}")
        
        # Fallback to sentiment-based emotion
        sentiment = self.analyze(text)
        emotion_map = {
            "positive": "joy",
            "negative": "sadness",
            "neutral": "neutral"
        }
        return {
            "emotion": emotion_map.get(sentiment["label"], "neutral"),
            "score": sentiment.get("confidence", 0.5),
            "method": "fallback"
        }

