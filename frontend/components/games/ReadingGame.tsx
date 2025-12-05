'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const words = [
  { word: 'cat', syllables: ['cat'], audio: 'cat' },
  { word: 'elephant', syllables: ['el', 'e', 'phant'], audio: 'elephant' },
  { word: 'butterfly', syllables: ['but', 'ter', 'fly'], audio: 'butterfly' },
  { word: 'sunshine', syllables: ['sun', 'shine'], audio: 'sunshine' }
];

export function ReadingGame() {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [selectedSyllables, setSelectedSyllables] = useState<string[]>([]);
  const [score, setScore] = useState(0);

  const currentWord = words[currentWordIndex];
  const shuffledSyllables = [...currentWord.syllables].sort(() => Math.random() - 0.5);

  const handleSyllableClick = (syllable: string) => {
    if (selectedSyllables.includes(syllable)) return;
    setSelectedSyllables([...selectedSyllables, syllable]);
  };

  const handleCheck = () => {
    if (selectedSyllables.join('') === currentWord.word.replace(/\s/g, '')) {
      setScore(score + 1);
      nextWord();
    } else {
      setSelectedSyllables([]);
    }
  };

  const nextWord = () => {
    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
      setSelectedSyllables([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold mb-2">Syllable Match</h2>
        <Badge>Score: {score} / {words.length}</Badge>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="text-center">
            <motion.div
              key={currentWord.word}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-6xl font-bold mb-4"
            >
              {currentWord.word}
            </motion.div>
            <p className="text-lg text-gray-600 mb-4">
              Arrange the syllables to form the word
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4">Selected Syllables:</h3>
        <div className="flex gap-2 flex-wrap min-h-[60px] p-4 border-2 border-dashed rounded-lg">
          {selectedSyllables.map((syllable, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              <Badge className="text-lg px-4 py-2">{syllable}</Badge>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4">Available Syllables:</h3>
        <div className="flex gap-2 flex-wrap">
          {shuffledSyllables.map((syllable, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleSyllableClick(syllable)}
                disabled={selectedSyllables.includes(syllable)}
                className="text-xl px-6 py-3"
              >
                {syllable}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <Button size="lg" onClick={handleCheck} className="px-8">
          Check Answer
        </Button>
      </div>
    </div>
  );
}

