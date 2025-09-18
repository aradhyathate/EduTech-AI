import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Plus, MessageSquare, X, Trash2 } from "lucide-react";
import { format } from "date-fns";

export default function ChatSidebar({ 
  sessions, 
  currentSession, 
  isOpen, 
  onSelectSession, 
  onCreateSession,
  onDeleteSession,
  onClose 
}) {
  const sidebarContent = (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <Button 
          onClick={onCreateSession}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 px-2">
            Recent Chats
          </h3>
          
          <div className="space-y-1">
            <AnimatePresence>
              {sessions.map((session) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="relative group"
                >
                  <Button
                    variant="ghost"
                    onClick={() => onSelectSession(session)}
                    className={`w-full justify-start p-3 h-auto hover:bg-gray-100 dark:hover:bg-gray-800 ${
                      currentSession?.id === session.id 
                        ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                        : ''
                    }`}
                  >
                    <div className="flex flex-col items-start w-full pr-6">
                      <div className="flex items-center gap-2 w-full">
                        <MessageSquare className="w-4 h-4 flex-shrink-0" />
                        <span className="text-sm font-medium truncate">
                          {session.title}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {format(new Date(session.updated_date), 'MMM d, yyyy')} • {session.subject}
                      </div>
                    </div>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Are you sure you want to delete this chat?')) {
                        onDeleteSession(session.id);
                      }
                    }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-100 dark:hover:bg-red-900/50 text-gray-500 hover:text-red-600 dark:hover:text-red-400"
                    aria-label="Delete chat"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          
          {sessions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No chat sessions yet</p>
              <p className="text-xs">Start a conversation to see your chats here</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );

  // Desktop sidebar
  if (!isOpen) {
    return (
      <div className="hidden md:flex w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-col">
        {sidebarContent}
      </div>
    );
  }

  // Mobile sheet
  return (
    <>
      <div className="hidden md:flex w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-col">
        {sidebarContent}
      </div>
      
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>Chat History</SheetTitle>
          </SheetHeader>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    </>
  );
}