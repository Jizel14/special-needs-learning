'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Volume2, VolumeX, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { elevenLabsService } from '@/lib/ai/elevenlabs';

const words = [
  { word: 'cat', image: '🐱', arabic: 'قطة' },
  { word: 'dog', image: '🐶', arabic: 'كلب' },
  { word: 'bird', image: '🐦', arabic: 'طائر' },
  { word: 'fish', image: '🐟', arabic: 'سمكة' },
  { word: 'horse', image: '🐴', arabic: 'حصان' },
  { word: 'rabbit', image: '🐰', arabic: 'أرنب' },
  { word: 'lion', image: '🦁', arabic: 'أسد' },
  { word: 'elephant', image: '🐘', arabic: 'فيل' }
];

export function HearingGame() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const currentWord = words[currentWordIndex];
  const shuffledWords = [...words].sort(() => Math.random() - 0.5).slice(0, 4);
  const correctIndex = shuffledWords.findIndex(w => w.word === currentWord.word);

  // Removed auto-play on mount - require user interaction to play audio
  // This prevents browser autoplay policy issues
  // useEffect(() => {
  //   playWord();
  // }, [currentWordIndex]);

  const playWord = async () => {
    setPlaying(true);
    setError(null);
    setSelectedAnswer(null);

    const text = currentWord.word; // Store for Web Speech API fallback

    try {
      // Stop any currently playing audio first
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }

      // Clean up previous audio URL
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      const newAudioUrl = await elevenLabsService.textToSpeech(
        currentWord.word,
        '21m00Tcm4TlvDq8ikWAM',
        'en'
      );
      setAudioUrl(newAudioUrl);

      // Check if this is a Web Speech API placeholder (data URL)
      if (newAudioUrl.startsWith('data:audio')) {
        // Web Speech API is already playing, just mark as playing
        // The speech will complete on its own
        setTimeout(() => {
          setPlaying(false);
        }, currentWord.word.length * 100); // Estimate duration based on text length
        return;
      }

      // Create new audio element for Eleven Labs audio
      const audio = new Audio(newAudioUrl);
      audioRef.current = audio;

      // Wait for audio to be ready
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Audio loading timeout'));
        }, 10000);

        audio.oncanplaythrough = () => {
          clearTimeout(timeout);
          resolve(null);
        };
        audio.onerror = (e) => {
          clearTimeout(timeout);
          reject(new Error('Failed to load audio'));
        };
        audio.load();
      });

      // Play audio with error handling
      try {
        await audio.play();
      } catch (playError: any) {
        // Handle browser autoplay policy
        if (playError.name === 'NotAllowedError') {
          setError('Please click the play button to hear the audio. Some browsers require user interaction.');
        } else {
          throw playError;
        }
        setPlaying(false);
        return;
      }

      audio.onended = () => {
        setPlaying(false);
      };

      audio.onerror = (e) => {
        console.error('Audio playback error:', e);
        setError('Failed to play audio. Please check your API key and try again.');
        setPlaying(false);
      };
    } catch (err: any) {
      console.error('Error in playWord:', err);
      setError(err.message || 'Failed to generate speech. Please check your Eleven Labs API key.');
      setPlaying(false);
    }
  };

  const handleAnswer = (word: string) => {
    if (selectedAnswer) return;
    
    setSelectedAnswer(word);
    const isCorrect = word === currentWord.word;
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        nextRound();
      }, 2000);
    } else {
      setTimeout(() => {
        setSelectedAnswer(null);
      }, 2000);
    }
  };

  const nextRound = () => {
    if (round < 5) {
      setRound(round + 1);
      setCurrentWordIndex((currentWordIndex + 1) % words.length);
      setSelectedAnswer(null);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
      }
    };
  }, [audioUrl]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Volume2 className="w-8 h-8 text-yellow-500" />
          Listen & Match
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}/5</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Listen to the word and select the correct image</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <motion.div
              key={currentWord.word}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-9xl mb-4"
            >
              {currentWord.image}
            </motion.div>
            
            <div className="flex justify-center gap-4">
              <Button
                onClick={playWord}
                disabled={playing}
                className="bg-yellow-600 hover:bg-yellow-700 text-lg px-8 py-6"
              >
                {playing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Playing...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5 mr-2" />
                    Play Word
                  </>
                )}
              </Button>
              {playing && (
                <Button
                  onClick={stopAudio}
                  variant="outline"
                  className="text-lg px-8 py-6"
                >
                  <VolumeX className="w-5 h-5 mr-2" />
                  Stop
                </Button>
              )}
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {shuffledWords.map((word, index) => {
          const isSelected = selectedAnswer === word.word;
          const isCorrect = word.word === currentWord.word;
          const showResult = selectedAnswer !== null;

          return (
            <motion.div
              key={word.word}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                className={`w-full h-32 flex flex-col items-center justify-center gap-2 text-lg ${
                  showResult && isSelected
                    ? isCorrect
                      ? 'bg-green-500 hover:bg-green-600 text-white border-green-600'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-600'
                    : showResult && isCorrect
                    ? 'bg-green-100 border-green-500'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => handleAnswer(word.word)}
                disabled={selectedAnswer !== null}
              >
                <span className="text-5xl">{word.image}</span>
                <span className="text-sm font-semibold">{word.word}</span>
                {showResult && isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2"
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    ) : (
                      <XCircle className="w-6 h-6 text-white" />
                    )}
                  </motion.div>
                )}
              </Button>
            </motion.div>
          );
        })}
      </div>

      {round > 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center"
        >
          <Card className="bg-gradient-to-r from-yellow-400 to-orange-400">
            <CardContent className="pt-6">
              <h3 className="text-3xl font-bold mb-2">Game Complete! 🎉</h3>
              <p className="text-xl">Your score: {score}/5</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

