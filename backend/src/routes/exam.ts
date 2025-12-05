import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { grokService } from '../services/ai/grokService';
import { sentimentService } from '../services/ai/sentimentService';
import axios from 'axios';
import { ExamStatus } from '@prisma/client';

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Get all exams
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const exams = await prisma.exam.findMany({
      where: { createdBy: req.user!.id }
    });
    res.json(exams);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get exam by ID
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const exam = await prisma.exam.findFirst({
      where: {
        id: req.params.id,
        createdBy: req.user!.id
      }
    });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }
    res.json(exam);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Create exam
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { childId, title, description, questions, timeLimit, status } = req.body;
    
    const exam = await prisma.exam.create({
      data: {
        createdBy: req.user!.id,
        childId,
        title,
        description,
        questions: questions || [],
        timeLimit,
        status: (status?.toUpperCase() || 'DRAFT') as ExamStatus
      }
    });
    res.status(201).json(exam);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Submit exam results
router.post('/:id/submit', authenticate, async (req: AuthRequest, res) => {
  try {
    const exam = await prisma.exam.findFirst({
      where: {
        id: req.params.id,
        createdBy: req.user!.id
      }
    });
    
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found' });
    }

    const { answers } = req.body;
    const questions = exam.questions as any[];
    let score = 0;
    const totalPoints = questions.reduce((sum: number, q: any) => sum + q.points, 0);
    const answerResults = questions.map((question: any) => {
      const answer = answers.find((a: any) => a.questionId === question.id);
      const isCorrect = answer && answer.answer === question.correctAnswer;
      if (isCorrect) score += question.points;
      
      return {
        questionId: question.id,
        answer: answer?.answer || '',
        isCorrect: isCorrect || false,
        points: isCorrect ? question.points : 0
      };
    });

    const percentage = (score / totalPoints) * 100;

    // AI Analysis
    const textAnswers = answerResults
      .map(a => questions.find((q: any) => q.id === a.questionId)?.question + ': ' + a.answer)
      .join(' ');

    // Get sentiment analysis
    let sentiment = null;
    let emotions = null;
    try {
      const sentimentResponse = await axios.post(`${AI_SERVICE_URL}/sentiment/analyze`, {
        texts: answerResults.map(a => a.answer).filter(a => a),
        language: 'ar'
      });
      sentiment = sentimentResponse.data.results;

      const emotionResponse = await axios.post(`${AI_SERVICE_URL}/exam/analyze-emotions`, {
        responses: answerResults.map(a => ({ id: a.questionId, text: a.answer })),
        exam_type: exam.title
      });
      emotions = emotionResponse.data.emotions;
    } catch (error) {
      console.error('AI service error:', error);
    }

    // Get Grok analysis
    let learningDifficulties: string[] = [];
    let recommendations: string[] = [];
    try {
      const grokAnalysis = await grokService.analyzeExamResults(exam as any, answerResults, percentage);
      learningDifficulties = grokAnalysis.difficulties || [];
      recommendations = grokAnalysis.recommendations || [];
    } catch (error) {
      console.error('Grok analysis error:', error);
    }

    const results = {
      score,
      totalPoints,
      percentage,
      answers: answerResults,
      aiAnalysis: {
        learningDifficulties,
        recommendations,
        sentiment,
        emotions
      },
      completedAt: new Date()
    };

    const updatedExam = await prisma.exam.update({
      where: { id: req.params.id },
      data: {
        results,
        status: ExamStatus.COMPLETED
      }
    });
    
    res.json(updatedExam);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

