'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiClient } from '@/lib/api/client';
import { useAuthStore } from '@/lib/store/authStore';
import { Users, TrendingUp, FileText, Brain, Plus, ArrowRight, Sparkles, Activity, Heart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AddChildModal } from '@/components/modals/AddChildModal';
import { ExamCreator } from '@/components/exams/ExamCreator';
import { Sidebar } from '@/components/layout/Sidebar';
import { AIIntegrationPanel } from '@/components/ai/AIIntegrationPanel';
import { PsychologistAssistant } from '@/components/ai/PsychologistAssistant';
import { BackgroundAnimation } from '@/components/animations/BackgroundAnimation';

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

interface Exam {
  _id?: string;
  id?: string;
  title: string;
  status: string;
  childId: string;
  results?: {
    score: number;
    percentage: number;
    aiAnalysis?: {
      learningDifficulties: string[];
      recommendations: string[];
    };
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

export default function ParentDashboard() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const router = useRouter();
  const [children, setChildren] = useState<Child[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [showExamCreator, setShowExamCreator] = useState(false);
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchData();
    }
  }, [mounted]);

  const fetchData = async () => {
    try {
      const [childrenRes, examsRes] = await Promise.all([
        apiClient.get('/children'),
        apiClient.get('/exams')
      ]);
      setChildren(childrenRes.data);
      setExams(examsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExam = (childId: string) => {
    setSelectedChildId(childId);
    setShowExamCreator(true);
  };

  // Static loading spinner - defined as constant to prevent hydration errors
  const LoadingSpinner = (
    <div className="min-h-screen animated-gradient flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full mx-auto mb-4 animate-spin" />
        <p className="text-xl text-gray-600 dark:text-gray-300 font-semibold">Loading your dashboard...</p>
      </div>
    </div>
  );

  if (!mounted || loading) {
    return LoadingSpinner;
  }

  const overallProgress = children.length > 0
    ? children.reduce((sum, child) => sum + child.progress.overall, 0) / children.length
    : 0;

  return (
    <div className="min-h-screen animated-gradient dark:from-gray-900 dark:to-gray-800 pt-16 relative">
      <Sidebar role="parent" />
      <div className="md:ml-64 container mx-auto p-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-6xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
                {t('dashboard.parent.title')}
              </h1>
              <p className="text-2xl md:text-3xl text-gray-600 dark:text-gray-400">
                Welcome back, <span className="font-semibold text-red-600">{user?.firstName}</span> 👋
              </p>
            </div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <AddChildModal onSuccess={fetchData} />
            </motion.div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <motion.div variants={itemVariants}>
            <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-red-300 cursor-pointer group">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900 group-hover:bg-blue-200 transition-colors">
                      <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span>Children</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="text-5xl md:text-6xl font-bold mb-3"
                >
                  {children.length}
                </motion.div>
                <p className="text-base md:text-lg text-gray-500">Active profiles</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-green-300 cursor-pointer group">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900 group-hover:bg-green-200 transition-colors">
                      <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <span>Overall Progress</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                  className="text-5xl md:text-6xl font-bold mb-3"
                >
                  {overallProgress.toFixed(0)}%
                </motion.div>
                <Progress value={overallProgress} className="h-4 mb-3" />
                <p className="text-base md:text-lg text-gray-500">Average across all children</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-purple-300 cursor-pointer group">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900 group-hover:bg-purple-200 transition-colors">
                      <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <span>Exams</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.4, type: 'spring' }}
                  className="text-5xl md:text-6xl font-bold mb-3"
                >
                  {exams.length}
                </motion.div>
                <p className="text-base md:text-lg text-gray-500">Total assessments</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="hover:shadow-xl transition-all duration-300 border-2 hover:border-yellow-300 cursor-pointer group">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900 group-hover:bg-yellow-200 transition-colors">
                      <Brain className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <span>AI Insights</span>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className="text-5xl md:text-6xl font-bold mb-3"
                >
                  {exams.filter(e => e.results?.aiAnalysis).length}
                </motion.div>
                <p className="text-base md:text-lg text-gray-500">Analyses available</p>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <Tabs defaultValue="children" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="children" className="gap-2">
              <Users className="w-4 h-4" />
              Children
            </TabsTrigger>
            <TabsTrigger value="exams" className="gap-2">
              <FileText className="w-4 h-4" />
              Exams
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-2">
              <Brain className="w-4 h-4" />
              AI Insights
            </TabsTrigger>
            <TabsTrigger value="psychologist" className="gap-2">
              <Heart className="w-4 h-4" />
              Psychologist
            </TabsTrigger>
          </TabsList>

          <TabsContent value="children" className="space-y-4">
            <AnimatePresence mode="wait">
              {children.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <Card className="text-center py-12">
                    <CardContent className="py-16">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Users className="w-24 h-24 mx-auto mb-6 text-gray-400" />
                      </motion.div>
                      <h3 className="text-3xl font-bold mb-4">No children yet</h3>
                      <p className="text-lg text-gray-500 mb-6">Add your first child to start tracking their progress</p>
                      <AddChildModal onSuccess={fetchData} />
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {children.map((child, index) => {
                    const childId = child._id || child.id || `child-${index}`;
                    return (
                    <motion.div
                      key={String(childId)}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02, y: -5 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Card className="h-full hover:shadow-xl transition-all duration-300 cursor-pointer border-2 hover:border-red-300">
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-3xl mb-2 font-bold">
                                {child.firstName} {child.lastName}
                              </CardTitle>
                              <CardDescription className="text-lg">Age: {child.age} years</CardDescription>
                            </div>
                            <motion.div
                              whileHover={{ rotate: 360 }}
                              transition={{ duration: 0.5 }}
                            >
                              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold text-lg">
                                {child.firstName[0]}
                              </div>
                            </motion.div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <div className="flex justify-between mb-3">
                              <span className="text-base md:text-lg font-semibold">Overall Progress</span>
                              <span className="font-bold text-2xl">{child.progress.overall.toFixed(0)}%</span>
                            </div>
                            <Progress value={child.progress.overall} className="h-3" />
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {child.conditions.map((condition, condIndex) => (
                              <Badge key={`${childId}-condition-${condIndex}-${condition}`} variant="outline" className="capitalize">
                                {condition}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex gap-2 pt-2">
                            <Button
                              className="flex-1"
                              onClick={() => router.push(`/child/dashboard?childId=${childId}`)}
                            >
                              View Dashboard
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => handleCreateExam(childId)}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="exams" className="space-y-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Exams</h2>
              {children.length > 0 && (
                <Button onClick={() => setShowExamCreator(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Exam
                </Button>
              )}
            </div>
            <AnimatePresence mode="wait">
              {exams.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <Card className="text-center py-12">
                    <CardContent>
                      <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-xl font-semibold mb-2">No exams yet</h3>
                      <p className="text-gray-500 mb-4">Create an exam to assess your child's progress</p>
                      {children.length > 0 && (
                        <Button onClick={() => setShowExamCreator(true)}>
                          <Plus className="w-4 h-4 mr-2" />
                          Create First Exam
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid grid-cols-1 gap-4"
                >
                  {exams.map((exam, examIndex) => {
                    const examId = exam._id || exam.id || `exam-${examIndex}`;
                    return (
                      <motion.div
                        key={String(examId)}
                        variants={itemVariants}
                        whileHover={{ x: 5 }}
                      >
                        <Card className="hover:shadow-lg transition-all">
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="text-xl">{exam.title}</CardTitle>
                                <CardDescription className="mt-1">
                                  Status: <Badge className={exam.status === 'completed' ? 'bg-green-500' : ''}>{exam.status}</Badge>
                                </CardDescription>
                              </div>
                              {exam.results && exam.results.percentage !== undefined && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="text-right"
                                >
                                  <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-green-400 bg-clip-text text-transparent">
                                    {exam.results.percentage.toFixed(0)}%
                                  </div>
                                  <div className="text-sm text-gray-500">Score</div>
                                </motion.div>
                              )}
                            </div>
                          </CardHeader>
                          {exam.results?.aiAnalysis && (
                            <CardContent>
                              <div className="space-y-3 pt-4 border-t">
                                {exam.results.aiAnalysis.learningDifficulties.length > 0 && (
                                  <div>
                                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                                      <Activity className="w-4 h-4 text-orange-500" />
                                      Difficulties Detected:
                                    </h4>
                                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                                      {exam.results.aiAnalysis.learningDifficulties.map((d, i) => (
                                        <li key={`${examId}-difficulty-${i}-${d.substring(0, 10)}`}>{d}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {exam.results.aiAnalysis.recommendations.length > 0 && (
                                  <div>
                                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                                      <Sparkles className="w-4 h-4 text-blue-500" />
                                      Recommendations:
                                    </h4>
                                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                                      {exam.results.aiAnalysis.recommendations.map((r, i) => (
                                        <li key={`${examId}-recommendation-${i}-${r.substring(0, 10)}`}>{r}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>

                  <TabsContent value="insights" className="space-y-4">
                    <AIIntegrationPanel />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-yellow-500" />
                  AI-Generated Insights
                </CardTitle>
                <CardDescription>
                  Analysis based on your children's performance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  AI insights will appear here based on exam results and progress data.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="psychologist" className="space-y-4">
            <div className="h-[calc(100vh-300px)] min-h-[600px]">
              <PsychologistAssistant />
            </div>
          </TabsContent>
        </Tabs>

        <ExamCreator
          childId={selectedChildId || children[0]?._id || ''}
          open={showExamCreator}
          onOpenChange={setShowExamCreator}
        />
      </div>
    </div>
  );
}
