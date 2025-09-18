import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { ChatSession } from "@/entities/ChatSession";
import { Quiz as QuizEntity } from "@/entities/Quiz";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  User as UserIcon,
  Brain,
  Trophy,
  Target,
  BookOpen,
  MessageSquare,
  TrendingUp,
  Settings,
  Calendar,
  Users
} from "lucide-react";
import { format } from "date-fns";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// Badge system with achievement logic
const allBadges = [
  { 
    id: 'quiz-master', 
    name: 'Quiz Master', 
    description: 'Complete 10 quizzes', 
    icon: Trophy,
    requirement: (stats) => stats.quizzes_completed >= 10
  },
  { 
    id: 'curious-mind', 
    name: 'Curious Mind', 
    description: 'Ask 25 questions', 
    icon: Brain,
    requirement: (stats) => stats.total_questions_asked >= 25
  },
  { 
    id: 'streaker', 
    name: 'Hot Streak', 
    description: 'Maintain a 5-day study streak', 
    icon: TrendingUp,
    requirement: (stats) => stats.study_streak >= 5
  },
  { 
    id: 'high-achiever', 
    name: 'High Achiever', 
    description: 'Maintain 85%+ average quiz score', 
    icon: Target,
    requirement: (stats) => stats.average_quiz_score >= 85
  },
  {
    id: 'collaborator', 
    name: 'Collaborator', 
    description: 'Active in community discussions', 
    icon: Users,
    requirement: () => false // Placeholder for community features
  },
];

export default function Profile() {
  const [user, setUser] = useState(null);
  const [userSessions, setUserSessions] = useState([]);
  const [userQuizzes, setUserQuizzes] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setEditForm({
        full_name: userData.full_name || "",
        learning_preferences: userData.learning_preferences || {
          preferred_subjects: [],
          difficulty_level: "intermediate",
          learning_style: "mixed"
        }
      });

      // Load user sessions and quizzes
      const [sessions, quizzes] = await Promise.all([
        ChatSession.filter({}, "-updated_date", 10),
        QuizEntity.filter({}, "-updated_date", 10)
      ]);
      
      setUserSessions(sessions);
      setUserQuizzes(quizzes);

      // Update badges based on current progress
      const stats = userData.progress_stats || {};
      const earnedBadges = allBadges
        .filter(badge => badge.requirement(stats))
        .map(badge => badge.id);

      // Only update if badges have changed
      const currentBadges = userData.earned_badges || [];
      if (JSON.stringify(earnedBadges.sort()) !== JSON.stringify(currentBadges.sort())) {
        await User.updateMyUserData({ earned_badges: earnedBadges });
        setUser(prev => ({ ...prev, earned_badges: earnedBadges }));
      }
    } catch (error) {
      await User.login();
    }
  };

  const saveProfile = async () => {
    await User.updateMyUserData({
      full_name: editForm.full_name,
      learning_preferences: editForm.learning_preferences
    });
    setUser(prev => ({
      ...prev,
      full_name: editForm.full_name,
      learning_preferences: editForm.learning_preferences
    }));
    setIsEditing(false);
  };

  const updatePreference = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      learning_preferences: {
        ...prev.learning_preferences,
        [field]: value
      }
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <UserIcon className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Please log in to view profile</h2>
          <Button onClick={() => User.login()}>Login to EduBot</Button>
        </div>
      </div>
    );
  }

  const stats = user.progress_stats || {};
  const quizDataForChart = userQuizzes
    .filter(q => q.completed_at && q.user_score !== null)
    .sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at))
    .slice(-10)
    .map(quiz => ({
      date: format(new Date(quiz.completed_at), 'MMM d'),
      score: quiz.user_score,
    }));

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="shadow-xl">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {user.full_name || 'Engineering Student'}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-300 mb-1">{user.email}</p>
                  <Badge variant="secondary" className="mb-4">
                    {user.role === 'admin' ? 'Administrator' : 'Student'}
                  </Badge>
                  <div className="text-sm text-gray-500">
                    Member since {format(new Date(user.created_date), 'MMMM yyyy')}
                  </div>
                </div>
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  variant={isEditing ? "default" : "outline"}
                  className="flex items-center gap-2"
                >
                  <Settings className="w-4 h-4" />
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Edit Profile Form */}
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-8"
          >
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Edit Profile & Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input
                    id="full_name"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm(prev => ({...prev, full_name: e.target.value}))}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Difficulty Level</Label>
                    <Select
                      value={editForm.learning_preferences?.difficulty_level}
                      onValueChange={(value) => updatePreference('difficulty_level', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Learning Style</Label>
                    <Select
                      value={editForm.learning_preferences?.learning_style}
                      onValueChange={(value) => updatePreference('learning_style', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="visual">Visual Learner</SelectItem>
                        <SelectItem value="practical">Practical Learner</SelectItem>
                        <SelectItem value="theoretical">Theoretical Learner</SelectItem>
                        <SelectItem value="mixed">Mixed Approach</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={saveProfile} className="bg-blue-600 hover:bg-blue-700">
                    Save Changes
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.total_questions_asked || 0}
                </div>
                <p className="text-sm text-gray-500">Questions Asked</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.quizzes_completed || 0}
                </div>
                <p className="text-sm text-gray-500">Quizzes Completed</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.average_quiz_score || 0}%
                </div>
                <p className="text-sm text-gray-500">Avg Quiz Score</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl mx-auto mb-4 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.study_streak || 0}
                </div>
                <p className="text-sm text-gray-500">Study Streak</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Dashboard Sections */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-2"
          >
            <Card className="shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5"/>
                  Quiz Performance Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                {quizDataForChart.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={quizDataForChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="score" fill="#1e40af" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No quiz data to display yet</p>
                    <p className="text-sm mt-1">Complete some quizzes to see your progress!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5"/>
                  Achievement Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {allBadges.map(badge => {
                    const hasEarned = user.earned_badges?.includes(badge.id);
                    const Icon = badge.icon;
                    return (
                      <div 
                        key={badge.id} 
                        className="text-center p-3 rounded-lg transition-all duration-300 hover:scale-105" 
                        title={badge.description}
                      >
                        <div className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center ${
                          hasEarned 
                            ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg' 
                            : 'bg-gray-200 text-gray-400 dark:bg-gray-700 dark:text-gray-500'
                        }`}>
                          <Icon className="w-6 h-6"/>
                        </div>
                        <p className={`font-medium text-xs ${hasEarned ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                          {badge.name}
                        </p>
                        {hasEarned && (
                          <div className="text-xs text-yellow-600 mt-1">✓ Earned</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <div className="grid lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Recent Chat Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {userSessions.length > 0 ? userSessions.map((session) => (
                    <div key={session.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <Brain className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{session.title}</p>
                        <p className="text-xs text-gray-500">
                          {session.subject} • {format(new Date(session.updated_date), 'MMM d, HH:mm')}
                        </p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-6 text-gray-500">
                      <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No chat sessions yet</p>
                      <p className="text-xs">Start a conversation to see your chats here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Recent Quiz Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {userQuizzes.length > 0 ? userQuizzes.map((quiz) => (
                    <div key={quiz.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        quiz.user_score >= 80 ? 'bg-green-100 dark:bg-green-900/30' :
                        quiz.user_score >= 60 ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                        'bg-red-100 dark:bg-red-900/30'
                      }`}>
                        <Target className={`w-5 h-5 ${
                          quiz.user_score >= 80 ? 'text-green-600' :
                          quiz.user_score >= 60 ? 'text-yellow-600' :
                          'text-red-600'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{quiz.subject}</p>
                            <p className="text-xs text-gray-500">
                              {quiz.difficulty} • {quiz.completed_at ? format(new Date(quiz.completed_at), 'MMM d') : 'In progress'}
                            </p>
                          </div>
                          <Badge variant="secondary" className="ml-2">
                            {quiz.user_score !== null ? `${quiz.user_score}%` : 'N/A'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-6 text-gray-500">
                      <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No quizzes taken yet</p>
                      <p className="text-xs">Take a quiz to track your progress</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}