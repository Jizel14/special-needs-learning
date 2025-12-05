import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export const sentimentService = {
  async analyzeSentiment(texts: string[], language: string = 'en') {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/sentiment/analyze`, {
        texts,
        language
      });
      return response.data;
    } catch (error: any) {
      console.error('Sentiment analysis error:', error.message);
      return { results: [] };
    }
  },

  async detectEmotions(responses: Array<{ id: string; text: string }>) {
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/exam/analyze-emotions`, {
        responses,
        exam_type: 'general'
      });
      return response.data;
    } catch (error: any) {
      console.error('Emotion detection error:', error.message);
      return { emotions: [] };
    }
  }
};

