
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/entities/User";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Zap,
  BookOpen,
  Code,
  BarChart3,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  Sparkles,
  Target,
  Users,
  Layers,
  Flashlight
} from "lucide-react";

export default function Landing() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
    } catch (error) {
      setUser(null);
    }
  };

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Solutions",
      description: "Get step-by-step explanations for complex engineering problems.",
      gradient: "from-blue-500 to-cyan-500",
      link: createPageUrl("Chat")
    },
    {
      icon: Code,
      title: "Code Review Assistant",
      description: "Real-time code analysis and suggestions to improve your skills.",
      gradient: "from-purple-500 to-pink-500",
      link: createPageUrl("Chat")
    },
    {
      icon: BarChart3,
      title: "Progress Dashboard",
      description: "Monitor your learning journey with detailed analytics and insights.",
      gradient: "from-green-500 to-emerald-500",
      link: createPageUrl("Profile")
    },
    {
      icon: BookOpen,
      title: "Interactive Quizzes",
      description: "Adaptive quizzes that adjust difficulty based on your performance.",
      gradient: "from-orange-500 to-red-500",
      link: createPageUrl("Quiz")
    },
    {
      icon: Flashlight,
      title: "Visual Simulations",
      description: "Understand complex concepts through interactive diagrams.",
      gradient: "from-yellow-500 to-amber-500",
      link: createPageUrl("Simulations")
    },
    {
      icon: Users,
      title: "Peer Community",
      description: "Connect with fellow students for group study and problem solving.",
      gradient: "from-indigo-500 to-violet-500",
      link: createPageUrl("Community")
    },
    {
      icon: Layers,
      title: "AI Flashcards",
      description: "Generate and study flashcards on any topic to reinforce learning.",
      gradient: "from-rose-500 to-pink-500",
      link: createPageUrl("Flashcards")
    }
  ];

  const subjects = [
    "Mathematics", "Physics", "Chemistry", "Electrical Engineering",
    "Mechanical Engineering", "Civil Engineering", "Computer Science", "Programming"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-indigo-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <span className="text-2xl font-bold gradient-text">EduBot</span>
              </div>

              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
                Your AI-Powered
                <span className="gradient-text block">Engineering Tutor</span>
              </h1>

              <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                Master engineering concepts with personalized AI tutoring, step-by-step solutions, and interactive learning experiences designed for your success.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link to={createPageUrl("Chat")}>
                    <Button className="w-full sm:w-auto px-8 py-4 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl">
                      Start Learning
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <Button
                    onClick={() => User.login()}
                    className="w-full sm:w-auto px-8 py-4 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    Get Started Free
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                )}

                <Link to={createPageUrl("Quiz")}>
                  <Button variant="outline" className="w-full sm:w-auto px-8 py-4 text-lg border-2 hover:bg-gray-50 dark:hover:bg-gray-800 transform hover:scale-105 transition-all duration-200">
                    Try Demo Quiz
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-6 mt-8 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Free to start
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  24/7 AI support
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Progress tracking
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="glass-morphism rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-sm text-gray-500">EduBot Chat</span>
                </div>

                <div className="space-y-4">
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 ml-8">
                    <p className="text-gray-700 dark:text-gray-300">How do I solve this differential equation?</p>
                  </div>
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-4 mr-8 text-white">
                    <p>I'll help you solve it step by step! Let's start by identifying the type of differential equation...</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span>AI is typing...</span>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center animate-bounce">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white/50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Advanced Learning Features
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Comprehensive tools designed to accelerate your engineering education and problem-solving skills.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group h-full"
              >
                <Link to={feature.link} className="h-full block">
                  <div className="glass-morphism rounded-2xl p-8 h-full hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2">
                    <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{feature.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{feature.description}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Comprehensive Subject Coverage
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Master every engineering discipline with specialized AI tutoring
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {subjects.map((subject, index) => (
              <motion.div
                key={subject}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                viewport={{ once: true }}
                className="glass-morphism rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <span className="font-medium text-gray-800 dark:text-gray-200">{subject}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Excel in Engineering?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of engineering students who are already mastering their subjects with EduBot.
            </p>

            {user ? (
              <Link to={createPageUrl("Chat")}>
                <Button className="px-8 py-4 text-lg bg-white text-blue-600 hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg">
                  Continue Learning
                  <MessageSquare className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            ) : (
              <Button
                onClick={() => User.login()}
                className="px-8 py-4 text-lg bg-white text-blue-600 hover:bg-gray-100 transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                Start Your Journey
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            )}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
