import axios from 'axios';

const AI_SERVICE_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:8000';
const HF_API_KEY = process.env.NEXT_PUBLIC_HF_API_KEY;

export const sentimentService = {
  async analyzeSentiment(texts: string[], language: string = 'en'): Promise<any> {
    try {
      // Use Hugging Face API directly if available
      if (HF_API_KEY) {
        const results = await Promise.all(
          texts.map(async (text) => {
            try {
              // Try emotion model first (better for educational context)
              let response;
              try {
                response = await axios.post(
                  'https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base',
                  { inputs: text },
                  {
                    headers: {
                      'Authorization': `Bearer ${HF_API_KEY}`
                    },
                    timeout: 30000
                  }
                );
                
                // Process emotion results
                if (Array.isArray(response.data) && response.data[0]) {
                  const emotions = response.data[0];
                  const topEmotion = emotions.reduce((max: any, emotion: any) => 
                    emotion.score > max.score ? emotion : max
                  );
                  
                  // Map emotions to sentiment
                  const emotionToSentiment: { [key: string]: string } = {
                    'joy': 'POSITIVE',
                    'optimism': 'POSITIVE',
                    'love': 'POSITIVE',
                    'sadness': 'NEGATIVE',
                    'anger': 'NEGATIVE',
                    'fear': 'NEGATIVE',
                    'disgust': 'NEGATIVE',
                    'surprise': 'NEUTRAL',
                    'neutral': 'NEUTRAL'
                  };
                  
                  return {
                    text,
                    sentiment: emotionToSentiment[topEmotion.label] || 'NEUTRAL',
                    score: topEmotion.score,
                    emotion: topEmotion.label,
                    emotions: emotions.map((e: any) => ({
                      label: e.label,
                      score: e.score
                    }))
                  };
                }
              } catch (emotionError: any) {
                // Fallback to sentiment model
                console.warn('Emotion model failed, trying sentiment model...');
                response = await axios.post(
                  'https://api-inference.huggingface.co/models/cardiffnlp/twitter-roberta-base-sentiment-latest',
                  { inputs: text },
                  {
                    headers: {
                      'Authorization': `Bearer ${HF_API_KEY}`
                    },
                    timeout: 30000
                  }
                );
              }
              
              // Process sentiment results
              if (Array.isArray(response.data) && response.data[0]) {
                const sentiments = response.data[0];
                const topSentiment = sentiments.reduce((max: any, sent: any) => 
                  sent.score > max.score ? sent : max
                );
                
                return {
                  text,
                  sentiment: topSentiment.label === 'LABEL_0' ? 'NEGATIVE' : 
                            topSentiment.label === 'LABEL_1' ? 'NEUTRAL' : 'POSITIVE',
                  score: topSentiment.score,
                  raw: sentiments
                };
              }
              
              return {
                text,
                sentiment: 'NEUTRAL',
                score: 0.5
              };
            } catch (err: any) {
              console.warn('Hugging Face sentiment error for text:', err.message);
              return {
                text,
                sentiment: 'NEUTRAL',
                score: 0.5
              };
            }
          })
        );
        return { results };
      }
      
      // Fallback: try AI service if available
      try {
        const response = await axios.post(`${AI_SERVICE_URL}/sentiment/analyze`, {
          texts,
          language
        }, { timeout: 10000 });
        return response.data;
      } catch (serviceError: any) {
        // If AI service is not available, return basic sentiment
        return {
          results: texts.map(text => ({
            text,
            sentiment: 'NEUTRAL',
            score: 0.5
          }))
        };
      }
    } catch (error: any) {
      console.error('Sentiment analysis error:', error.message);
      // Return neutral sentiment as fallback
      return {
        results: texts.map(text => ({
          text,
          sentiment: 'NEUTRAL',
          score: 0.5
        }))
      };
    }
  },

  async detectEmotion(text: string): Promise<any> {
    try {
      // Direct Hugging Face API call if available
      if (HF_API_KEY) {
        const response = await axios.post(
          'https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base',
          { inputs: text },
          {
            headers: {
              'Authorization': `Bearer ${HF_API_KEY}`
            }
          }
        );
        return response.data;
      }
      
      // Fallback to AI service
      const response = await axios.post(`${AI_SERVICE_URL}/exam/analyze-emotions`, {
        responses: [{ id: '1', text }],
        exam_type: 'general'
      });
      return response.data;
    } catch (error: any) {
      console.error('Emotion detection error:', error.message);
      throw error;
    }
  }
};

