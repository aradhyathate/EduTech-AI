import React from "react";
import { Button } from "@/components/ui/button";
import { Calculator, Code, HelpCircle, BookOpen } from "lucide-react";

const quickActions = [
  {
    id: "solve_problem",
    title: "Solve Problem",
    description: "Get step-by-step solutions",
    icon: Calculator,
    color: "from-blue-500 to-cyan-500"
  },
  {
    id: "review_code", 
    title: "Review Code",
    description: "Analyze and improve code",
    icon: Code,
    color: "from-purple-500 to-pink-500"
  },
  {
    id: "explain_concept",
    title: "Explain Concept", 
    description: "Understand complex topics",
    icon: HelpCircle,
    color: "from-green-500 to-emerald-500"
  },
  {
    id: "create_quiz",
    title: "Practice Quiz",
    description: "Test your knowledge",
    icon: BookOpen,
    color: "from-orange-500 to-red-500"
  }
];

export default function QuickActions({ onAction }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl w-full">
      {quickActions.map((action) => (
        <Button
          key={action.id}
          variant="outline"
          onClick={() => onAction(action.id)}
          className="h-auto p-4 flex flex-col items-center gap-3 hover:shadow-lg transition-all duration-200 group"
        >
          <div className={`w-12 h-12 bg-gradient-to-r ${action.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200`}>
            <action.icon className="w-6 h-6 text-white" />
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900 dark:text-white">
              {action.title}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {action.description}
            </div>
          </div>
        </Button>
      ))}
    </div>
  );
}