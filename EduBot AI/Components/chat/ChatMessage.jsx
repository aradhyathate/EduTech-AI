import React, { useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Brain, User, Copy, Check, Code, Calculator, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function ChatMessage({ message, isUser, onDelete }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getMessageIcon = () => {
    if (isUser) return User;
    
    switch (message.message_type) {
      case "code": return Code;
      case "solution": return Calculator;
      default: return Brain;
    }
  };

  const MessageIcon = getMessageIcon();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex gap-3 max-w-full md:max-w-4xl ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
          isUser 
            ? 'bg-gray-200 dark:bg-gray-700' 
            : 'bg-gradient-to-r from-blue-600 to-indigo-600'
        }`}>
          <MessageIcon className={`w-4 h-4 ${isUser ? 'text-gray-600 dark:text-gray-300' : 'text-white'}`} />
        </div>

        <div className={`group ${isUser ? 'text-right' : 'text-left'}`}>
          <div className={`inline-block px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-none'
              : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-bl-none'
          }`}>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              {isUser ? (
                <div className="whitespace-pre-wrap">{message.content}</div>
              ) : (
                <ReactMarkdown>
                  {message.content}
                </ReactMarkdown>
              )}
            </div>
            {message.metadata?.attached_files?.length > 0 && (
              <div className="mt-2 text-xs italic opacity-75">
                Attached: {message.metadata.attached_files.join(', ')}
              </div>
            )}
          </div>
          
          <div className={`flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity ${
            isUser ? 'justify-end' : 'justify-start'
          }`}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(message.content)}
              className="h-6 px-2 text-xs"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>

            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="h-6 px-2 text-xs text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </Button>
            )}
            
            <span className="text-xs text-gray-500">
              {format(new Date(message.timestamp), 'HH:mm')}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}