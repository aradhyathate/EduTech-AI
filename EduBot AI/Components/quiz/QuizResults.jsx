import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Clock,
  Target,
  CheckCircle,
  XCircle,
  RotateCcw,
  BookOpen
} from "lucide-react";

export default function QuizResults({ results, subject, difficulty, onStartNew }) {
  const { score, correctAnswers, totalQuestions, timeElapsed, results: questionResults } = results;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreMessage = (score) => {
    if (score >= 90) return "Outstanding! 🎉";
    if (score >= 80) return "Great job! 👏";
    if (score >= 70) return "Good work! 👍";
    if (score >= 60) return "Keep practicing! 💪";
    return "Need more study! 📚";
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Results Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Quiz Complete!
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          {getScoreMessage(score)}
        </p>
      </motion.div>

      {/* Score Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="mb-8 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-center">
              <div className={`text-4xl font-bold mb-2 ${getScoreColor(score)} text-white`}>
                {score}%
              </div>
              <div className="text-lg opacity-90">
                {correctAnswers} out of {totalQuestions} correct
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span className="font-medium">Accuracy</span>
                </div>
                <Progress value={score} className="mb-2" />
                <span className="text-sm text-gray-500">{score}%</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-green-600" />
                  <span className="font-medium">Time</span>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatTime(timeElapsed)}
                </div>
                <span className="text-sm text-gray-500">Total time</span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <BookOpen className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">Subject</span>
                </div>
                <Badge variant="secondary" className="text-sm">
                  {subject} - {difficulty}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Question Review */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="space-y-4 mb-8"
      >
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Question Review
        </h2>
        
        {questionResults.map((result, index) => (
          <Card key={index} className={`border-l-4 ${
            result.isCorrect ? 'border-l-green-500' : 'border-l-red-500'
          }`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  result.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  {result.isCorrect ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Question {index + 1}
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    {result.question}
                  </p>
                  
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Your answer: </span>
                      <span className={result.isCorrect ? 'text-green-600' : 'text-red-600'}>
                        {result.userAnswer}
                      </span>
                    </div>
                    {!result.isCorrect && (
                      <div>
                        <span className="font-medium">Correct answer: </span>
                        <span className="text-green-600">{result.correctAnswer}</span>
                      </div>
                    )}
                    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="font-medium">Explanation: </span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {result.explanation}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <Button
          onClick={onStartNew}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-lg"
        >
          <RotateCcw className="w-5 h-5 mr-2" />
          Take Another Quiz
        </Button>
      </motion.div>
    </div>
  );
}