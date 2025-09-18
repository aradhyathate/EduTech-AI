import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calculator,
  Zap,
  BookOpen,
  Brain,
  Loader2,
  Play
} from "lucide-react";

const subjectIcons = {
  mathematics: Calculator,
  physics: Zap,
  chemistry: BookOpen,
  electrical: Zap,
  mechanical: Zap,
  civil: Zap,
  computer_science: Brain,
  programming: Brain
};

export default function SubjectSelector({
  subjects,
  difficulties,
  selectedSubject,
  selectedDifficulty,
  onSubjectChange,
  onDifficultyChange,
  onStartQuiz,
  isGenerating
}) {
  return (
    <div className="space-y-8">
      {/* Subject Selection */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Choose Your Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subjects.map((subject) => {
              const Icon = subjectIcons[subject.value] || BookOpen;
              return (
                <motion.button
                  key={subject.value}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSubjectChange(subject.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                    selectedSubject === subject.value
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      selectedSubject === subject.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-medium text-sm text-center">
                      {subject.label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Difficulty Selection */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Select Difficulty</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {difficulties.map((difficulty) => (
              <motion.button
                key={difficulty.value}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onDifficultyChange(difficulty.value)}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  selectedDifficulty === difficulty.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }`}
              >
                <div className="text-center">
                  <div className={`w-4 h-4 ${difficulty.color} rounded-full mx-auto mb-2`}></div>
                  <div className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                    {difficulty.label}
                  </div>
                  <div className="text-sm text-gray-500">
                    {difficulty.value === 'beginner' && 'Perfect for getting started'}
                    {difficulty.value === 'intermediate' && 'Good for building confidence'}
                    {difficulty.value === 'advanced' && 'Challenge your expertise'}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Start Quiz Button */}
      <div className="text-center">
        <Button
          onClick={() => onStartQuiz(selectedSubject, selectedDifficulty)}
          disabled={!selectedSubject || !selectedDifficulty || isGenerating}
          className="px-8 py-4 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Generating Quiz...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Start Quiz
            </>
          )}
        </Button>
        
        {selectedSubject && selectedDifficulty && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <Badge variant="secondary">
              {subjects.find(s => s.value === selectedSubject)?.label}
            </Badge>
            <Badge variant="secondary">
              {difficulties.find(d => d.value === selectedDifficulty)?.label}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}