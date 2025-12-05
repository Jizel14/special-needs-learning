'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Volume2, VolumeX, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { elevenLabsService } from '@/lib/ai/elevenlabs';

const phonemes = [
  { sound: 'cat', letters: 'c-a-t', word: 'cat', image: '🐱' },
  { sound: 'dog', letters: 'd-o-g', word: 'dog', image: '🐶' },
  { sound: 'sun', letters: 's-u-n', word: 'sun', image: '☀️' },
  { sound: 'hat', letters: 'h-a-t', word: 'hat', image: '🎩' },
  { sound: 'pen', letters: 'p-e-n', word: 'pen', image: '✏️' },
  { sound: 'cup', letters: 'c-u-p', word: 'cup', image: '☕' },
  { sound: 'bed', letters: 'b-e-d', word: 'bed', image: '🛏️' },
  { sound: 'box', letters: 'b-o-x', word: 'box', image: '📦' }
];

export function PhonemePracticeGame() {
  const [currentPhonemeIndex, setCurrentPhonemeIndex] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const currentPhoneme = phonemes[currentPhonemeIndex];
  const letterOptions = [
    currentPhoneme.letters,
    phonemes[(currentPhonemeIndex + 1) % phonemes.length].letters,
    phonemes[(currentPhonemeIndex + 2) % phonemes.length].letters,
    phonemes[(currentPhonemeIndex + 3) % phonemes.length].letters
  ].sort(() => Math.random() - 0.5);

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

  const playSound = async () => {
    setPlaying(true);
    setError(null);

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
        currentPhoneme.word,
        '21m00Tcm4TlvDq8ikWAM',
        'en'
      );
      setAudioUrl(newAudioUrl);

      // Create new audio element
      const audio = new Audio(newAudioUrl);
      audioRef.current = audio;

      // Wait for audio to be ready
      await new Promise((resolve, reject) => {
        audio.oncanplaythrough = () => resolve(null);
        audio.onerror = () => reject(new Error('Failed to load audio'));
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
      console.error('Error in playSound:', err);
      setError(err.message || 'Failed to generate speech. Please check your Eleven Labs API key.');
      setPlaying(false);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlaying(false);
    }
  };

  const handleLetterSelect = (letters: string) => {
    if (selectedLetters !== null) return;
    
    setSelectedLetters(letters);
    const isCorrect = letters === currentPhoneme.letters;
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        if (round < 5) {
          setRound(round + 1);
          setCurrentPhonemeIndex((currentPhonemeIndex + 1) % phonemes.length);
          setSelectedLetters(null);
        }
      }, 2000);
    } else {
      setTimeout(() => {
        setSelectedLetters(null);
      }, 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <BookOpen className="w-8 h-8 text-green-500" />
          Phoneme Practice
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}/5</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Listen and match the sound to letters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <motion.div
              key={currentPhoneme.word}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-9xl mb-4"
            >
              {currentPhoneme.image}
            </motion.div>
            
            <div className="flex justify-center gap-4">
              <Button
                onClick={playSound}
                disabled={playing}
                className="bg-green-600 hover:bg-green-700 text-lg px-8 py-6"
              >
                {playing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Playing...
                  </>
                ) : (
                  <>
                    <Volume2 className="w-5 h-5 mr-2" />
                    Play Sound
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

            <p className="text-xl font-semibold text-gray-700 dark:text-gray-300 mt-4">
              Which letters make this sound?
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {letterOptions.map((letters, index) => {
          const isSelected = selectedLetters === letters;
          const isCorrect = letters === currentPhoneme.letters;
          const showResult = selectedLetters !== null;

          return (
            <motion.div
              key={letters}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                className={`w-full h-24 text-2xl font-bold ${
                  showResult && isSelected
                    ? isCorrect
                      ? 'bg-green-500 hover:bg-green-600 text-white border-green-600'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-600'
                    : showResult && isCorrect
                    ? 'bg-green-100 border-green-500'
                    : 'hover:bg-green-50 dark:hover:bg-green-900/20'
                }`}
                onClick={() => handleLetterSelect(letters)}
                disabled={selectedLetters !== null}
              >
                {letters.split('-').map((letter, i) => (
                  <span key={i} className="mx-1">{letter}</span>
                ))}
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

      {selectedLetters && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {selectedLetters === currentPhoneme.letters ? (
            <p className="text-green-600 text-2xl font-bold">Excellent! 🎉</p>
          ) : (
            <p className="text-red-600 text-2xl font-bold">
              Try again! The correct answer is {currentPhoneme.letters}
            </p>
          )}
        </motion.div>
      )}

      {round > 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center"
        >
          <Card className="bg-gradient-to-r from-green-400 to-emerald-400">
            <CardContent className="pt-6">
              <h3 className="text-3xl font-bold mb-2 text-white">Game Complete! 🎉</h3>
              <p className="text-xl text-white">Your score: {score}/5</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

