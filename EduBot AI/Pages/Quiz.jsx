
import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { Quiz as QuizEntity } from "@/entities/Quiz"; // Renamed to avoid conflict with component name
import { InvokeLLM } from "@/integrations/Core";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BookOpen,
  Brain,
  Clock,
  Target,
  CheckCircle,
  XCircle,
  RotateCcw,
  Trophy,
  Zap
} from "lucide-react";

import QuizCard from "../components/quiz/QuizCard";
import QuizResults from "../components/quiz/QuizResults";
import SubjectSelector from "../components/quiz/SubjectSelector";

const subjects = [
  { value: "mathematics", label: "Mathematics" },
  { value: "physics", label: "Physics" },
  { value: "chemistry", label: "Chemistry" },
  { value: "electrical", label: "Electrical Engineering" },
  { value: "mechanical", label: "Mechanical Engineering" },
  { value: "civil", label: "Civil Engineering" },
  { value: "computer_science", label: "Computer Science" },
  { value: "programming", label: "Programming" }
];

const difficulties = [
  { value: "beginner", label: "Beginner", color: "bg-green-500" },
  { value: "intermediate", label: "Intermediate", color: "bg-yellow-500" },
  { value: "advanced", label: "Advanced", color: "bg-red-500" }
];

export default function Quiz() {
  const [user, setUser] = useState(null);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResults, setQuizResults] = useState(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");

  useEffect(() => {
    initializeUser();
  }, []);

  useEffect(() => {
    let interval;
    // Fix: Add quizStartTime to dependency array to prevent stale closure issues.
    // Also, ensure `currentQuiz` is null when `quizResults` is set to avoid timing issues.
    if (quizStartTime && !quizResults && currentQuiz) {
      interval = setInterval(() => {
        setTimeElapsed(Math.floor((Date.now() - quizStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStartTime, quizResults, currentQuiz]); // Added currentQuiz to dependencies

  const initializeUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      // Set default preferences
      const preferences = userData.learning_preferences;
      if (preferences?.preferred_subjects?.length > 0) {
        setSelectedSubject(preferences.preferred_subjects[0]);
      }
      setSelectedDifficulty(preferences?.difficulty_level || "intermediate");
    } catch (error) {
      await User.login();
    }
  };

  const generateQuiz = async (subject, difficulty) => {
    if (!subject || !difficulty) return;
    
    setIsGeneratingQuiz(true);
    try {
      const quizPrompt = `Generate a comprehensive ${difficulty} level quiz for ${subject} with exactly 10 multiple-choice questions. 

      Requirements:
      - Each question should have 4 options (A, B, C, D)
      - Include one correct answer per question
      - Provide detailed explanations for why each answer is correct
      - Cover diverse topics within the subject
      - Make questions practical and relevant to engineering students
      - Ensure ${difficulty} appropriate difficulty level

      Return the response in this JSON format:
      {
        "questions": [
          {
            "question": "Question text here?",
            "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
            "correct_answer": "A) Option 1",
            "explanation": "Detailed explanation of why this is correct...",
            "topic": "Specific topic/concept name"
          }
        ]
      }`;

      const response = await InvokeLLM({
        prompt: quizPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  correct_answer: { type: "string" },
                  explanation: { type: "string" },
                  topic: { type: "string" }
                }
              }
            }
          }
        }
      });

      const quiz = await QuizEntity.create({ // Use QuizEntity
        subject: subject,
        difficulty: difficulty,
        questions: response.questions,
        user_score: 0
      });

      setCurrentQuiz(quiz);
      setCurrentQuestion(0);
      setSelectedAnswers({});
      setQuizResults(null);
      setQuizStartTime(Date.now());
      setTimeElapsed(0);

    } catch (error) {
      console.error("Error generating quiz:", error);
    }
    setIsGeneratingQuiz(false);
  };

  const selectAnswer = (questionIndex, answer) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuiz && currentQuestion < currentQuiz.questions.length - 1) { // Added null check for currentQuiz
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const submitQuiz = async () => {
    if (!currentQuiz) return; // Added null check for currentQuiz

    const questions = currentQuiz.questions;
    let correctAnswers = 0;
    
    const results = questions.map((question, index) => {
      const userAnswer = selectedAnswers[index];
      const isCorrect = userAnswer === question.correct_answer;
      if (isCorrect) correctAnswers++;
      
      return {
        question: question.question,
        userAnswer: userAnswer || "No answer",
        correctAnswer: question.correct_answer,
        isCorrect,
        explanation: question.explanation,
        topic: question.topic
      };
    });

    const score = Math.round((correctAnswers / questions.length) * 100);
    const finalTime = Math.floor((Date.now() - quizStartTime) / 1000);

    // Update quiz in database
    await QuizEntity.update(currentQuiz.id, { // Use QuizEntity
      user_score: score,
      completed_at: new Date().toISOString(),
      time_taken: finalTime
    });

    // Update user progress
    if (user) {
      const currentStats = user.progress_stats || {};
      await User.updateMyUserData({
        progress_stats: {
          ...currentStats,
          quizzes_completed: (currentStats.quizzes_completed || 0) + 1,
          average_quiz_score: Math.round(((currentStats.average_quiz_score || 0) * (currentStats.quizzes_completed || 0) + score) / ((currentStats.quizzes_completed || 0) + 1))
        }
      });
    }

    setQuizResults({
      score,
      correctAnswers,
      totalQuestions: questions.length,
      timeElapsed: finalTime,
      results
    });
    setQuizStartTime(null); // Stop the timer
  };

  const startNewQuiz = () => {
    setCurrentQuiz(null);
    setQuizResults(null);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setQuizStartTime(null);
    setTimeElapsed(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Please log in to take quizzes</h2>
          <Button onClick={() => User.login()}>Login to EduBot</Button>
        </div>
      </div>
    );
  }

  // Quiz Results Screen
  if (quizResults) {
    return (
      <div className="min-h-screen p-4">
        <QuizResults 
          results={quizResults}
          subject={selectedSubject}
          difficulty={selectedDifficulty}
          onStartNew={startNewQuiz}
        />
      </div>
    );
  }

  // Active Quiz Screen
  if (currentQuiz) {
    const question = currentQuiz.questions[currentQuestion];
    const progress = ((currentQuestion + 1) / currentQuiz.questions.length) * 100;

    return (
      <div className="min-h-screen p-4">
        <div className="max-w-4xl mx-auto">
          {/* Quiz Header */}
          <Card className="mb-6 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="text-2xl">{subjects.find(s => s.value === currentQuiz.subject)?.label} Quiz</CardTitle>
                  <Badge variant="secondary" className="mt-2 bg-white/20 text-white border-white/30">
                    {difficulties.find(d => d.value === currentQuiz.difficulty)?.label}
                  </Badge>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 text-sm opacity-90">
                    <Clock className="w-4 h-4" />
                    {formatTime(timeElapsed)}
                  </div>
                  <div className="text-sm opacity-90">
                    Question {currentQuestion + 1} of {currentQuiz.questions.length}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>

          {/* Question Card */}
          <QuizCard
            question={question}
            questionIndex={currentQuestion}
            selectedAnswer={selectedAnswers[currentQuestion]}
            onSelectAnswer={(answer) => selectAnswer(currentQuestion, answer)}
          />

          {/* Navigation */}
          <div className="flex justify-between items-center mt-6">
            <Button
              variant="outline"
              onClick={previousQuestion}
              disabled={currentQuestion === 0}
            >
              Previous
            </Button>

            <div className="flex gap-2">
              {currentQuiz.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                    index === currentQuestion
                      ? 'bg-blue-600 text-white'
                      : selectedAnswers[index]
                      ? 'bg-green-100 text-green-700 border border-green-300'
                      : 'bg-gray-100 text-gray-600 border border-gray-300'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            {currentQuestion === currentQuiz.questions.length - 1 ? (
              <Button
                onClick={submitQuiz}
                className="bg-green-600 hover:bg-green-700"
                disabled={Object.keys(selectedAnswers).length < currentQuiz.questions.length}
              >
                Submit Quiz
              </Button>
            ) : (
              <Button onClick={nextQuestion}>
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Quiz Selection Screen
  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-4"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center">
              <Brain className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">Quiz Center</h1>
          </motion.div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Test your engineering knowledge with adaptive quizzes that challenge and help you grow.
          </p>
        </div>

        <SubjectSelector
          subjects={subjects}
          difficulties={difficulties}
          selectedSubject={selectedSubject}
          selectedDifficulty={selectedDifficulty}
          onSubjectChange={setSelectedSubject}
          onDifficultyChange={setSelectedDifficulty}
          onStartQuiz={generateQuiz}
          isGenerating={isGeneratingQuiz}
        />
      </div>
    </div>
  );
}
