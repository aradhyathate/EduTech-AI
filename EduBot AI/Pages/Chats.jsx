
import React, { useState, useEffect, useRef, useCallback } from "react";
import { User } from "@/entities/User";
import { ChatSession } from "@/entities/ChatSession";
import { InvokeLLM, UploadFile } from "@/integrations/Core";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Brain,
  Send,
  Plus,
  Code,
  Calculator,
  Lightbulb,
  MessageSquare,
  Loader2,
  Paperclip,
  X,
  Sparkles,
  BookOpen,
  Zap,
  Trash2
} from "lucide-react";

import ChatMessage from "../components/chat/ChatMessage";
import ChatSidebar from "../components/chat/ChatSidebar";
import QuickActions from "../components/chat/QuickActions";

const subjects = [
  { value: "mathematics", label: "Mathematics", icon: Calculator },
  { value: "physics", label: "Physics", icon: Zap },
  { value: "chemistry", label: "Chemistry", icon: BookOpen },
  { value: "electrical", label: "Electrical Engineering", icon: Zap },
  { value: "mechanical", label: "Mechanical Engineering", icon: Zap },
  { value: "civil", label: "Civil Engineering", icon: Zap },
  { value: "computer_science", label: "Computer Science", icon: Brain },
  { value: "programming", label: "Programming", icon: Code },
  { value: "general", label: "General Engineering", icon: Lightbulb }
];

export default function Chat() {
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [deepSearch, setDeepSearch] = useState(true);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadChatSessions = useCallback(async () => {
    const userSessions = await ChatSession.filter({ is_active: true }, "-updated_date", 20);
    setSessions(userSessions);
    
    if (userSessions.length > 0) {
      setCurrentSession(userSessions[0]);
      setMessages(userSessions[0].messages || []);
      setSelectedSubject(userSessions[0].subject);
    } else {
      setCurrentSession(null);
      setMessages([]);
      setSelectedSubject("general");
    }
  }, []); // Empty dependency array because ChatSession.filter is assumed stable or doesn't change

  const initializeChat = useCallback(async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      await loadChatSessions();
    } catch (error) {
      await User.login();
    }
  }, [loadChatSessions]); // Dependency on loadChatSessions

  useEffect(() => {
    initializeChat();
  }, [initializeChat]); // Dependency on initializeChat

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const createNewSession = useCallback(async () => {
    const newSession = await ChatSession.create({
      title: "New Chat Session",
      subject: selectedSubject,
      messages: [],
      is_active: true
    });
    
    setSessions(prev => [newSession, ...prev]);
    setCurrentSession(newSession);
    setMessages([]);
    setAttachedFiles([]);
    setIsSidebarOpen(false);
  }, [selectedSubject]);

  const selectSession = (session) => {
    setCurrentSession(session);
    setMessages(session.messages || []);
    setSelectedSubject(session.subject);
    setAttachedFiles([]);
    setIsSidebarOpen(false);
  };

  const handleDeleteSession = async (sessionIdToDelete) => {
    // Optimistically update UI
    setSessions(prev => prev.filter(s => s.id !== sessionIdToDelete));

    if (currentSession?.id === sessionIdToDelete) {
      setCurrentSession(null);
      setMessages([]);
      setAttachedFiles([]);
    }
    
    // Perform soft delete in the background
    try {
      await ChatSession.update(sessionIdToDelete, { is_active: false });
      // If the deleted session was the current one, load a new default or create one
      if (currentSession?.id === sessionIdToDelete) {
        await loadChatSessions(); // This will select the first active session or clear
        if (sessions.length === 1 && sessions[0].id === sessionIdToDelete) { // if only one session and it was deleted
           createNewSession();
        }
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
      // Optionally, revert UI update or show an error
      loadChatSessions(); // Re-fetch to correct the state
    }
  };

  const updateUserProgress = async () => {
    if (user) {
      const currentStats = user.progress_stats || {};
      await User.updateMyUserData({
        progress_stats: {
          ...currentStats,
          total_questions_asked: (currentStats.total_questions_asked || 0) + 1
        }
      });
    }
  };

  const sendMessage = async (messageText = inputMessage, messageType = "text") => {
    if ((!messageText.trim() && attachedFiles.length === 0) || isLoading) return;

    const userMessage = {
      role: "user",
      content: messageText,
      timestamp: new Date().toISOString(),
      message_type: messageType,
      metadata: { attached_files: attachedFiles.map(f => f.name) }
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputMessage("");
    setIsLoading(true);
    const filesToSend = [...attachedFiles];
    setAttachedFiles([]);

    try {
      let sessionTitle = currentSession?.title;
      // Update session title if it's the first message and there's text content
      if (newMessages.length === 1 && messageText) {
        sessionTitle = messageText.slice(0, 50) + (messageText.length > 50 ? "..." : "");
      } else if (newMessages.length === 1 && attachedFiles.length > 0) {
        sessionTitle = `Chat with file${attachedFiles.length > 1 ? "s" : ""}`;
      }

      // If no current session, create one
      let sessionToUpdate = currentSession;
      if (!sessionToUpdate) {
        sessionToUpdate = await ChatSession.create({
          title: sessionTitle || "New Chat", // Fallback title
          subject: selectedSubject,
          messages: [],
          is_active: true
        });
        setCurrentSession(sessionToUpdate);
        setSessions(prev => [sessionToUpdate, ...prev]);
      }

      const contextPrompt = `You are an expert engineering tutor, EduBot. Your goal is to provide professional, in-depth, and effective assistance to engineering students.
      
      Subject: ${subjects.find(s => s.value === selectedSubject)?.label || 'engineering'}.
      
      Your instructions:
      1.  **Professional Tone:** Maintain a helpful, encouraging, and expert tone.
      2.  **In-Depth Explanations:** When solving problems, provide clear, step-by-step solutions. Explain the 'why' behind each step, including the underlying principles and formulas.
      3.  **Code Formatting:** Always format code snippets using markdown triple backticks (e.g., \`\`\`python ... \`\`\`).
      4.  **Rich Formatting:** Use markdown for structure (headings, lists, bold, italics). Do not use raw asterisks for emphasis.
      5.  **Context Awareness:** If files are attached, analyze their content to inform your answer.
      
      User's question: "${messageText}"`;

      const aiResponse = await InvokeLLM({
        prompt: contextPrompt,
        add_context_from_internet: deepSearch,
        file_urls: filesToSend.map(f => f.url)
      });

      const assistantMessage = {
        role: "assistant",
        content: aiResponse,
        timestamp: new Date().toISOString(),
        message_type: "solution",
        metadata: { subject: selectedSubject }
      };

      const updatedMessages = [...newMessages, assistantMessage];
      setMessages(updatedMessages);
      
      await ChatSession.update(sessionToUpdate.id, {
        title: sessionTitle || sessionToUpdate.title, // Use generated title or existing
        messages: updatedMessages,
        subject: selectedSubject
      });
      // Update session in sidebar immediately if title changed
      setSessions(prevSessions => prevSessions.map(s => 
        s.id === sessionToUpdate.id ? { ...s, title: sessionTitle || s.title, messages: updatedMessages } : s
      ));


      await updateUserProgress();

    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: "I apologize, but I encountered an error. Please check the console for details or try again.",
        timestamp: new Date().toISOString(),
        message_type: "text"
      };
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAction = (action) => {
    let prompt = "";
    switch (action) {
      case "explain_concept":
        prompt = "Can you explain this concept with a step-by-step breakdown and practical examples?";
        break;
      case "solve_problem":
        prompt = "Please help me solve this problem with detailed step-by-step solution.";
        break;
      case "review_code":
        prompt = "Can you review this code and suggest improvements for better performance and readability?";
        break;
      case "create_quiz":
        prompt = "Create a practice quiz with 5 questions on this topic to test my understanding.";
        break;
      default:
        break;
    }
    setInputMessage(prompt);
    inputRef.current?.focus();
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadPromises = files.map(file => UploadFile({ file }));
      const results = await Promise.all(uploadPromises);
      const newFiles = results.map((res, i) => ({ name: files[i].name, url: res.file_url }));
      setAttachedFiles(prev => [...prev, ...newFiles]);
    } catch (error) {
      console.error("File upload failed:", error);
    }
    setIsUploading(false);
    event.target.value = null; // Reset file input
  };

  const handleRemoveFile = (indexToRemove) => {
    setAttachedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };
  
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Please log in to continue</h2>
          <Button onClick={() => User.login()}>Login to EduBot</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* Sidebar */}
      <ChatSidebar
        sessions={sessions}
        currentSession={currentSession}
        isOpen={isSidebarOpen}
        onSelectSession={selectSession}
        onCreateSession={createNewSession}
        onDeleteSession={handleDeleteSession}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 p-3 sm:p-4 z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(true)}
                className="md:hidden"
              >
                <MessageSquare className="w-5 h-5" />
              </Button>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-bold text-gray-900 dark:text-white">EduBot Tutor</h1>
                  <p className="text-sm text-gray-500">Your AI Engineering Assistant</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger className="w-32 sm:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.value} value={subject.value}>
                      <div className="flex items-center gap-2">
                        <subject.icon className="w-4 h-4" />
                        {subject.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                onClick={createNewSession}
                variant="ghost"
                size="icon"
                className="sm:hidden"
              >
                <Plus className="w-5 h-5" />
              </Button>

              <Button
                onClick={createNewSession}
                className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                New Chat
              </Button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900 dark:to-indigo-900 rounded-full flex items-center justify-center mb-6">
                <Brain className="w-10 h-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                Welcome to EduBot!
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md">
                Ask me anything about engineering concepts, problems, or code. I'll provide step-by-step explanations to help you learn.
              </p>
              <QuickActions onAction={handleQuickAction} />
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((message, index) => (
                <ChatMessage
                  key={index}
                  message={message}
                  isUser={message.role === "user"}
                />
              ))}
            </AnimatePresence>
          )}
          
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4"
            >
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
                <Brain className="w-4 h-4 text-white" />
              </div>
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span className="text-gray-500">EduBot is thinking...</span>
              </div>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <AnimatePresence>
            {(attachedFiles.length > 0 || isUploading) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-3 p-2 border rounded-lg bg-gray-50 dark:bg-gray-700"
              >
                <div className="flex flex-wrap gap-2">
                  {attachedFiles.map((file, index) => (
                    <Badge key={index} variant="secondary" className="p-2 text-sm">
                      <Paperclip className="w-3 h-3 mr-1" /> {file.name}
                      <button onClick={() => handleRemoveFile(index)} className="ml-2 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full">
                        <X className="w-3 h-3"/>
                      </button>
                    </Badge>
                  ))}
                  {isUploading && <Badge variant="outline" className="text-sm"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Uploading...</Badge>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Input
                ref={inputRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask anything, or attach a file..."
                className="w-full text-base pl-10 pr-4 py-3 h-12"
                disabled={isLoading || isUploading}
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                multiple
              />
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute left-1 top-1/2 -translate-y-1/2"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isLoading}
              >
                <Paperclip className="w-5 h-5 text-gray-500"/>
              </Button>
            </div>
            <Button
              onClick={() => sendMessage()}
              disabled={(!inputMessage.trim() && attachedFiles.length === 0) || isLoading || isUploading}
              className="px-6 bg-blue-600 hover:bg-blue-700 h-12"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
          
          <div className="mt-3 flex justify-between items-center text-xs text-gray-500">
            <span>Press Enter to send • Shift+Enter for new line</span>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              <label htmlFor="deep-search" className="font-medium text-gray-700 dark:text-gray-300">Deep Search</label>
              <Switch id="deep-search" checked={deepSearch} onCheckedChange={setDeepSearch} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
