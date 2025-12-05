'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { Trophy, BookOpen, Calculator, Eye, Gamepad2, Award, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// Removed LoadingSpinner import to prevent hydration issues

interface Child {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  age: number;
  conditions: string[];
  progress: {
    reading: number;
    math: number;
    visualRecognition: number;
    overall: number;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100
    }
  }
};

function ChildDashboardContent() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const fetchChildren = async () => {
    try {
      const response = await apiClient.get('/children');
      setChildren(response.data || []);
    } catch (error: any) {
      console.error('Error fetching children:', error);
      // Set empty array on error to prevent crashes
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    // Get childId from URL without useSearchParams to avoid Suspense
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const childId = params.get('childId');
      setSelectedChildId(childId);
    }
    fetchChildren();
  }, []);

  useEffect(() => {
    if (children.length > 0) {
      const child = selectedChildId 
        ? children.find(c => (c._id === selectedChildId || c.id === selectedChildId)) || children[0]
        : children[0];
      if (child) {
        console.log('👶 Child loaded:', child.firstName, 'Conditions:', child.conditions);
      }
    }
  }, [children, selectedChildId]);

  const conditions = {
    tsa: { label: 'TSA', color: 'bg-blue-500', icon: Eye, gradient: 'from-blue-500 to-cyan-500' },
    dyslexia: { label: 'Dyslexia', color: 'bg-green-500', icon: BookOpen, gradient: 'from-green-500 to-emerald-500' },
    dyscalculia: { label: 'Dyscalculia', color: 'bg-purple-500', icon: Calculator, gradient: 'from-purple-500 to-pink-500' },
    hearing: { label: 'Hearing', color: 'bg-yellow-500', icon: Eye, gradient: 'from-yellow-500 to-orange-500' },
    motor: { label: 'Motor', color: 'bg-red-500', icon: Gamepad2, gradient: 'from-red-500 to-rose-500' }
  };

  if (!mounted) {
    return null; // Don't render anything until mounted to prevent hydration mismatch
  }

  if (loading) {
    return (
      <div className="min-h-screen animated-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
          <p className="text-xl text-gray-600 font-semibold">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const child = selectedChildId 
    ? children.find(c => (c._id === selectedChildId || c.id === selectedChildId)) || children[0]
    : children[0];

  if (!child) {
    return (
      <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative">
        <div className="container mx-auto p-8">
          <Card className="text-center py-12">
            <CardContent>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              </motion.div>
              <h3 className="text-2xl font-semibold mb-2">No profile found</h3>
              <p className="text-lg text-gray-500">Please ask your parent to create a profile for you.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative">
      <div className="container mx-auto p-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-bold mb-2 bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
                {t('dashboard.child.title')}, {child.firstName}! 👋
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                Welcome to your learning space
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold text-3xl shadow-xl"
            >
              {child.firstName[0]}
            </motion.div>
          </div>
        </motion.div>

        {/* Conditions */}
        {(child.conditions && child.conditions.length > 0) && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex gap-2 mb-8 flex-wrap"
          >
            {child.conditions.map((condition, index) => {
              // Normalize condition to lowercase
              const normalizedCondition = condition.toLowerCase();
              const cond = conditions[normalizedCondition as keyof typeof conditions];
              if (!cond) return null;
              const Icon = cond.icon;
              const childId = child._id || child.id || 'child';
              const conditionKey = `${childId}-condition-${index}-${normalizedCondition}`;
              return (
                <motion.div
                  key={conditionKey}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <Badge className={`${cond.color} text-white gap-2 px-4 py-2 text-sm`}>
                    <Icon className="w-4 h-4" />
                    {cond.label}
                  </Badge>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Progress Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {[
            { key: 'reading', label: 'Reading', icon: BookOpen, color: 'blue', bgClass: 'bg-blue-100 dark:bg-blue-900', hoverClass: 'group-hover:bg-blue-200', iconClass: 'text-blue-600 dark:text-blue-400', value: child.progress.reading },
            { key: 'math', label: 'Math', icon: Calculator, color: 'purple', bgClass: 'bg-purple-100 dark:bg-purple-900', hoverClass: 'group-hover:bg-purple-200', iconClass: 'text-purple-600 dark:text-purple-400', value: child.progress.math },
            { key: 'visualRecognition', label: 'Visual Recognition', icon: Eye, color: 'green', bgClass: 'bg-green-100 dark:bg-green-900', hoverClass: 'group-hover:bg-green-200', iconClass: 'text-green-600 dark:text-green-400', value: child.progress.visualRecognition },
            { key: 'overall', label: 'Overall', icon: Trophy, color: 'yellow', bgClass: 'bg-yellow-100 dark:bg-yellow-900', hoverClass: 'group-hover:bg-yellow-200', iconClass: 'text-yellow-600 dark:text-yellow-400', value: child.progress.overall }
          ].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.key} variants={itemVariants}>
                <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-red-300 group">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${item.bgClass} ${item.hoverClass} transition-colors`}>
                        <Icon className={`w-5 h-5 ${item.iconClass}`} />
                      </div>
                      {item.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 + index * 0.1, type: 'spring' }}
                      className="text-4xl font-bold mb-2"
                    >
                      {item.value.toFixed(0)}%
                    </motion.div>
                    <Progress value={item.value} className="h-3" />
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Learning Spaces */}
        <div>
          <h2 className="text-3xl font-bold mb-6">Your Learning Spaces</h2>
          {(() => {
            // Normalize conditions to lowercase and filter valid ones
            const normalizedConditions = (child.conditions || []).map(c => c.toLowerCase());
            const validConditions = normalizedConditions.filter(c => conditions[c as keyof typeof conditions]);
            
            // If no valid conditions, show all learning spaces so child can explore
            const spacesToShow = validConditions.length > 0 
              ? validConditions 
              : Object.keys(conditions);
            
            console.log('🎮 Learning spaces to show:', spacesToShow, 'from conditions:', child.conditions);
            
            if (spacesToShow.length === 0) {
              return (
                <Card className="text-center py-12">
                  <CardContent>
                    <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-xl font-semibold mb-2">No learning spaces available</h3>
                    <p className="text-gray-500">Please contact your parent or teacher to set up your learning profile.</p>
                  </CardContent>
                </Card>
              );
            }
            
            return (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {spacesToShow.map((condition, index) => {
                  const cond = conditions[condition as keyof typeof conditions];
                  if (!cond) return null;
                  const Icon = cond.icon;
                  const childId = child._id || child.id || 'child';
                  const conditionKey = `${childId}-learning-space-${index}-${condition}`;
                  return (
                    <motion.div
                      key={conditionKey}
                      variants={itemVariants}
                      whileHover={{ scale: 1.05, y: -5 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link href={`/child/${condition}`}>
                        <Card className="h-full cursor-pointer hover:shadow-2xl transition-all duration-300 border-2 hover:border-red-300 group overflow-hidden relative">
                          <div className={`absolute inset-0 bg-gradient-to-br ${cond.gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />
                          <CardHeader>
                            <div className="flex items-center justify-between mb-4">
                              <motion.div
                                whileHover={{ rotate: 360, scale: 1.2 }}
                                transition={{ duration: 0.5 }}
                                className={`w-16 h-16 rounded-xl bg-gradient-to-br ${cond.gradient} flex items-center justify-center shadow-lg`}
                              >
                                <Icon className="w-8 h-8 text-white" />
                              </motion.div>
                              <motion.div
                                initial={{ x: -20, opacity: 0 }}
                                whileHover={{ x: 0, opacity: 1 }}
                              >
                                <ArrowRight className="w-6 h-6 text-gray-400 group-hover:text-red-600" />
                              </motion.div>
                            </div>
                            <CardTitle className="text-2xl">{cond.label} Space</CardTitle>
                            <CardDescription className="text-base">
                              Explore games and activities designed for {cond.label.toLowerCase()}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <Button className="w-full group-hover:bg-red-600 transition-colors bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600">
                              <Gamepad2 className="w-4 h-4 mr-2" />
                              Start Playing
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

export default function ChildDashboard() {
  return <ChildDashboardContent />;
}
