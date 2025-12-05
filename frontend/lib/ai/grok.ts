import axios from 'axios';

// Using OpenRouter for Grok API (free tier available)
const GROK_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const GROK_API_KEY = process.env.NEXT_PUBLIC_GROK_API_KEY;
const GROK_MODEL = 'x-ai/grok-4.1-fast:free'; // Free Grok model via OpenRouter

export const grokService = {
  async analyzeText(text: string): Promise<any> {
    if (!GROK_API_KEY) {
      throw new Error('Grok API key is not configured. Please set NEXT_PUBLIC_GROK_API_KEY in your environment variables.');
    }

    try {
      const response = await axios.post(
        GROK_API_URL,
        {
          model: GROK_MODEL,
          messages: [
            {
              role: 'system',
              content: 'You are an expert educational psychologist specializing in special needs education. Provide clear, actionable insights.'
            },
            {
              role: 'user',
              content: `Analyze the following text from a child's response and provide insights about their emotional state and potential learning difficulties:\n\n${text}`
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        },
        {
          headers: {
            'Authorization': `Bearer ${GROK_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
            'X-Title': 'Tunisian Educational Platform'
          },
          timeout: 30000
        }
      );

      return {
        analysis: response.data.choices[0]?.message?.content || '',
        model: GROK_MODEL,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      // Handle specific error codes
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. The API took too long to respond.');
      }
      if (error.response?.status === 401) {
        throw new Error('Invalid API key. Please check your OpenRouter API credentials.');
      }
      if (error.response?.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      }
      
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          error.message || 
                          'Unknown error';
      
      console.error('Grok API error:', error.response?.data || error.message);
      throw new Error(`Grok API error: ${errorMessage}`);
    }
  }
};
