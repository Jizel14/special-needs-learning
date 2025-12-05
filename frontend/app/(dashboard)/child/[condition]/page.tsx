'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api/client';
import { Gamepad2, BookOpen, Calculator, Eye, Volume2, ArrowLeft, Play, Star } from 'lucide-react';
import Link from 'next/link';
import { EmotionRecognitionGame } from '@/components/games/EmotionRecognition';
import { ReadingGame } from '@/components/games/ReadingGame';
import { MathGame } from '@/components/games/MathGame';
import { HearingGame } from '@/components/games/HearingGame';
import { MotorGame } from '@/components/games/MotorGame';
import { TSAGame } from '@/components/games/TSAGame';
import { QuantityMatchGame } from '@/components/games/QuantityMatchGame';
import { VisualStoryGame } from '@/components/games/VisualStoryGame';
import { PhonemePracticeGame } from '@/components/games/PhonemePracticeGame';
import { SimpleTapGame } from '@/components/games/SimpleTapGame';

const conditionConfig = {
  tsa: {
    label: 'TSA (Autism Spectrum)',
    icon: Eye,
    color: 'bg-blue-500',
    gradient: 'from-blue-500 to-cyan-500',
    description: 'Visual emotion recognition and structured activities',
    games: [
      { id: '1', name: 'Emotion Recognition', type: 'visual', component: 'emotion' },
      { id: '2', name: 'Social Understanding', type: 'interactive', component: 'tsa' }
    ]
  },
  dyslexia: {
    label: 'Dyslexia',
    icon: BookOpen,
    color: 'bg-green-500',
    gradient: 'from-green-500 to-emerald-500',
    description: 'Reading games with audio support',
    games: [
      { id: '3', name: 'Syllable Match', type: 'reading', component: 'reading' },
      { id: '4', name: 'Phoneme Practice', type: 'reading', component: 'phoneme' }
    ]
  },
  dyscalculia: {
    label: 'Dyscalculia',
    icon: Calculator,
    color: 'bg-purple-500',
    gradient: 'from-purple-500 to-pink-500',
    description: 'Progressive math games',
    games: [
      { id: '5', name: 'Number Recognition', type: 'math', component: 'math' },
      { id: '6', name: 'Quantity Match', type: 'math', component: 'quantity' }
    ]
  },
  hearing: {
    label: 'Hearing Impairment',
    icon: Volume2,
    color: 'bg-yellow-500',
    gradient: 'from-yellow-500 to-orange-500',
    description: 'Visual interfaces and sign language',
    games: [
      { id: '7', name: 'Listen & Match', type: 'visual', component: 'hearing' },
      { id: '8', name: 'Visual Story', type: 'interactive', component: 'visual-story' }
    ]
  },
  motor: {
    label: 'Motor Impairment',
    icon: Gamepad2,
    color: 'bg-red-500',
    gradient: 'from-red-500 to-rose-500',
    description: 'Simplified interfaces and large buttons',
    games: [
      { id: '9', name: 'Color Match', type: 'motor', component: 'motor' },
      { id: '10', name: 'Simple Tap', type: 'motor', component: 'simple-tap' }
    ]
  }
};

function ConditionSpaceContent() {
  const params = useParams();
  const router = useRouter();
  const condition = params.condition as string;
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  const fetchGames = async () => {
    try {
      const response = await apiClient.get(`/games/${condition}`);
      console.log('📡 API response for games:', response.data);
      // Ensure games from API have component property
      const gamesWithComponent = (response.data || []).map((game: any) => {
        // If game doesn't have component, try to match it from config
        if (!game.component) {
          const configGames = conditionConfig[condition as keyof typeof conditionConfig]?.games || [];
          const matchedGame = configGames.find((g: any) => g.id === game.id || g.name === game.name);
          return { ...game, component: matchedGame?.component || game.component };
        }
        return game;
      });
      const finalGames = gamesWithComponent.length > 0 ? gamesWithComponent : conditionConfig[condition as keyof typeof conditionConfig]?.games || [];
      console.log('✅ Setting games:', finalGames);
      setGames(finalGames);
    } catch (error) {
      console.error('❌ Error fetching games:', error);
      // Use default games from config
      const defaultGames = conditionConfig[condition as keyof typeof conditionConfig]?.games || [];
      console.log('✅ Using default games from config:', defaultGames);
      setGames(defaultGames);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (condition) {
      fetchGames();
    }
  }, [condition]);

  const config = conditionConfig[condition as keyof typeof conditionConfig];
  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="pt-6 text-center">
            <p>Condition not found</p>
            <Button onClick={() => router.back()} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const Icon = config.icon;

  const renderGame = () => {
    if (!selectedGame) return null;
    const game = games.find(g => g.id === selectedGame);
    if (!game) {
      console.error('❌ Game not found for ID:', selectedGame, 'Available games:', games);
      return (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-xl">Game not found!</p>
            <Button onClick={() => setSelectedGame(null)} className="mt-4">
              Back to Games
            </Button>
          </CardContent>
        </Card>
      );
    }

    console.log('🎮 Rendering game:', game.name, 'Component:', game.component);

    const component = game.component || game.type;
    switch (component) {
      case 'emotion':
        return <EmotionRecognitionGame />;
      case 'reading':
        return <ReadingGame />;
      case 'math':
        return <MathGame />;
      case 'hearing':
        return <HearingGame />;
      case 'motor':
        return <MotorGame />;
      case 'tsa':
        return <TSAGame />;
      case 'quantity':
      case 'quantity-match':
        return <QuantityMatchGame />;
      case 'visual-story':
      case 'visualstory':
        return <VisualStoryGame />;
      case 'phoneme':
      case 'phoneme-practice':
        return <PhonemePracticeGame />;
      case 'simple-tap':
      case 'simpletap':
        return <SimpleTapGame />;
      default:
        console.warn('⚠️ Unknown game component:', component, 'Game:', game);
        return (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-xl">Game component "{component}" not recognized!</p>
              <p className="text-sm text-gray-500 mt-2">Game: {game.name}, ID: {game.id}</p>
              <Button onClick={() => setSelectedGame(null)} className="mt-4">
                Back to Games
              </Button>
            </CardContent>
          </Card>
        );
    }
  };

  // Static loading spinner component to prevent hydration errors
  function LoadingSpinner() {
    return (
      <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
          <p className="text-xl text-gray-600 dark:text-gray-300 font-semibold">Loading games...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative">
      <div className="container mx-auto p-8">
        {!selectedGame ? (
          <>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <Link href="/child/dashboard">
                <Button variant="ghost" className="mb-4 gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>
              </Link>
              <div className="flex items-center gap-6 mb-4">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-xl`}
                >
                  <Icon className="w-10 h-10 text-white" />
                </motion.div>
                <div>
                  <h1 className="text-5xl md:text-6xl font-bold mb-4">{config.label} Space</h1>
                  <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400">{config.description}</p>
                </div>
              </div>
            </motion.div>

            {games.length === 0 ? (
              <Card className="p-8 text-center">
                <CardContent>
                  <p className="text-xl text-gray-600 dark:text-gray-400 mb-4">No games available yet.</p>
                  <p className="text-sm text-gray-500">Games will appear here soon!</p>
                </CardContent>
              </Card>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {games.map((game, index) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Card className="h-full hover:shadow-2xl transition-all duration-300 border-2 hover:border-red-300 group overflow-hidden relative">
                      <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none`} />
                      <CardHeader>
                        <div className="flex items-center justify-between mb-4">
                          <motion.div
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.5 }}
                            className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shadow-lg`}
                          >
                            <Play className="w-7 h-7 text-white" />
                          </motion.div>
                          <Badge variant="outline" className="capitalize">{game.type}</Badge>
                        </div>
                        <CardTitle className="text-2xl font-bold">{game.name}</CardTitle>
                        <CardDescription className="text-lg">
                          {game.difficulty || 'Easy'} level
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button
                          className="w-full group-hover:bg-red-600 transition-colors text-lg py-6 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('🎮 Starting game:', game.id, 'Component:', game.component, 'Full game:', game);
                            if (game && game.id) {
                              setSelectedGame(game.id);
                            } else {
                              console.error('❌ Game ID is missing:', game);
                            }
                          }}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Play Game
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="mb-6"
            >
              <Button
                variant="ghost"
                onClick={() => {
                  console.log('Going back to games list');
                  setSelectedGame(null);
                }}
                className="gap-2 text-lg h-12"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Games
              </Button>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {renderGame()}
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function ConditionSpace() {
  return (
    <Suspense fallback={
      <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
          <p className="text-xl text-gray-600 font-semibold">Loading games...</p>
        </div>
      </div>
    }>
      <ConditionSpaceContent />
    </Suspense>
  );
}
