from typing import Dict, Any
import re

class NLPProcessor:
    def __init__(self):
        pass
    
    def process(self, text: str, language: str = "en") -> Dict[str, Any]:
        """Process text with basic NLP operations"""
        return {
            "word_count": len(text.split()),
            "character_count": len(text),
            "sentence_count": len(re.split(r'[.!?]+', text)),
            "language": language,
            "has_questions": "?" in text,
            "has_exclamations": "!" in text,
            "readability_score": self._calculate_readability(text)
        }
    
    def _calculate_readability(self, text: str) -> float:
        """Simple readability score (0-100)"""
        words = text.split()
        sentences = re.split(r'[.!?]+', text)
        if len(sentences) == 0 or len(words) == 0:
            return 0
        
        avg_sentence_length = len(words) / len(sentences)
        avg_word_length = sum(len(word) for word in words) / len(words)
        
        # Simple readability formula
        score = 100 - (avg_sentence_length * 1.5) - (avg_word_length * 2)
        return max(0, min(100, score))

