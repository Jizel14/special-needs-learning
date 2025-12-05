import axios from 'axios';

const ELEVEN_LABS_API_URL = 'https://api.elevenlabs.io/v1';
const ELEVEN_LABS_API_KEY = process.env.NEXT_PUBLIC_ELEVEN_LABS_KEY || '';

export const elevenLabsService = {
  async textToSpeech(text: string, voiceId: string = '21m00Tcm4TlvDq8ikWAM', language: 'en' | 'ar' = 'en'): Promise<string> {
    // Fallback to Web Speech API if Eleven Labs is not configured
    if (!ELEVEN_LABS_API_KEY) {
      console.warn('Eleven Labs API key not configured. Using browser Web Speech API as fallback.');
      return this.useWebSpeechAPI(text, language);
    }

    try {
      const response = await axios.post(
        `${ELEVEN_LABS_API_URL}/text-to-speech/${voiceId}`,
        {
          text,
          model_id: 'eleven_multilingual_v2',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
            style: 0.0,
            use_speaker_boost: true
          }
        },
        {
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': ELEVEN_LABS_API_KEY
          },
          responseType: 'blob',
          timeout: 30000
        }
      );

      // Convert blob to data URL
      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Verify the blob is valid
      if (audioBlob.size === 0) {
        throw new Error('Received empty audio file from API');
      }
      
      return audioUrl;
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.warn('Eleven Labs API key invalid. Falling back to Web Speech API.');
        return this.useWebSpeechAPI(text, language);
      }
      if (error.response?.status === 429) {
        console.warn('Eleven Labs rate limit exceeded. Falling back to Web Speech API.');
        return this.useWebSpeechAPI(text, language);
      }
      console.error('Eleven Labs API error:', error.message);
      // Fallback to Web Speech API on any error
      return this.useWebSpeechAPI(text, language);
    }
  },

  useWebSpeechAPI(text: string, language: 'en' | 'ar' = 'en'): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis is not supported in this browser. Please configure Eleven Labs API key.'));
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'ar' ? 'ar-SA' : 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Create a simple audio URL that triggers speech synthesis
      // Note: Web Speech API doesn't return audio URL, so we use a data URL as placeholder
      // The actual speech will be handled by the browser
      const placeholderUrl = `data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBzGH0fPTgjMGHm7A7+OZURAJR6Hh8sVtJAUwgM/y2Yk3CBhpu+/nn00QDFCn4/C2YxwGOJHX8sx5LAUkd8fw3ZBACBRdtOnrqFUUCkaf4PK+bCEHMYfR89OCMwYebsDv45lREAlHoeHyxW0kBTCAz/LZiTcIGGm77+efTRAMUKfj8LZjHAY4kdfyzHksBSR3x/DdkEA=`;
      
      utterance.onstart = () => {
        resolve(placeholderUrl);
      };

      utterance.onerror = (event) => {
        reject(new Error(`Speech synthesis failed: ${event.error}`));
      };

      window.speechSynthesis.speak(utterance);
    });
  },

  getAvailableVoices() {
    return {
      english: [
        { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', gender: 'female' },
        { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi', gender: 'female' },
        { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', gender: 'female' },
        { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni', gender: 'male' },
        { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli', gender: 'female' }
      ],
      arabic: [
        { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel (Multilingual)', gender: 'female' },
        { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (Multilingual)', gender: 'female' }
      ]
    };
  }
};

