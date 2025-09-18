import React, { useState } from "react";
import { InvokeLLM, UploadFile, ExtractDataFromUploadedFile } from "@/integrations/Core";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Layers, Brain, Loader2, RefreshCw, Upload, FileText, Globe, Video } from "lucide-react";
import { FlashcardSet } from "@/entities/FlashcardSet";

const Flashcard = ({ card, isFlipped, onFlip }) => {
  return (
    <div className="w-full h-80 perspective-1000 cursor-pointer" onClick={onFlip}>
      <motion.div
        className="relative w-full h-full preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front of card (Question) */}
        <div 
          className="absolute w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl shadow-xl border-2 border-blue-200 dark:border-blue-700"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="mb-4 p-2 bg-blue-500 rounded-full">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">Question</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{card.question}</p>
          <div className="absolute bottom-4 text-xs text-gray-500">Click to reveal answer</div>
        </div>
        
        {/* Back of card (Answer) */}
        <div 
          className="absolute w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl shadow-xl border-2 border-green-200 dark:border-green-700"
          style={{ 
            backfaceVisibility: "hidden", 
            transform: "rotateY(180deg)" 
          }}
        >
          <div className="mb-4 p-2 bg-green-500 rounded-full">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Answer</h3>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{card.answer}</p>
          <div className="absolute bottom-4 text-xs text-gray-500">Click to see question</div>
        </div>
      </motion.div>
    </div>
  );
};

export default function Flashcards() {
  const [activeTab, setActiveTab] = useState("topic");
  const [topic, setTopic] = useState("");
  const [url, setUrl] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [flashcardSet, setFlashcardSet] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [flippedStates, setFlippedStates] = useState([]);

  const generateFlashcardsFromTopic = async () => {
    if (!topic) return;
    setIsLoading(true);
    setFlashcardSet(null);

    const prompt = `Generate exactly 12 high-quality flashcards for the engineering topic: "${topic}". 
    
    Requirements:
    - Each flashcard should have a clear, concise QUESTION
    - Each flashcard should have a detailed, accurate ANSWER
    - Cover different aspects and subtopics within "${topic}"
    - Make questions challenging but fair for engineering students
    - Include practical applications where relevant
    
    Return as JSON with a "cards" array containing objects with "question" and "answer" properties.`;

    try {
      const response = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            cards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" },
                },
                required: ["question", "answer"],
              },
            },
          },
          required: ["cards"],
        },
      });

      if (response && response.cards && response.cards.length > 0) {
        const newSet = { title: topic, subject: 'general', cards: response.cards };
        setFlashcardSet(newSet);
        setCurrentCardIndex(0);
        setFlippedStates(new Array(response.cards.length).fill(false));
      }
    } catch (e) {
      console.error("Failed to generate flashcards", e);
    } finally {
      setIsLoading(false);
    }
  };

  const generateFlashcardsFromUrl = async () => {
    if (!url) return;
    setIsLoading(true);
    setFlashcardSet(null);

    const prompt = `Extract key information from the provided URL and generate 10 educational flashcards based on the content.
    
    URL: ${url}
    
    Create flashcards that test understanding of the main concepts, facts, and principles from this content.
    Each card should have a clear question and detailed answer.`;

    try {
      const response = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            cards: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" },
                },
                required: ["question", "answer"],
              },
            },
          },
          required: ["cards"],
        },
      });

      if (response && response.cards && response.cards.length > 0) {
        const newSet = { title: `Flashcards from: ${url}`, subject: 'general', cards: response.cards };
        setFlashcardSet(newSet);
        setCurrentCardIndex(0);
        setFlippedStates(new Array(response.cards.length).fill(false));
      }
    } catch (e) {
      console.error("Failed to generate flashcards from URL", e);
    } finally {
      setIsLoading(false);
    }
  };

  const generateFlashcardsFromFile = async () => {
    if (!uploadedFile) return;
    setIsLoading(true);
    setFlashcardSet(null);

    try {
      // Extract data from uploaded file
      const extractionResult = await ExtractDataFromUploadedFile({
        file_url: uploadedFile.url,
        json_schema: {
          type: "object",
          properties: {
            content: { type: "string" },
            key_topics: { type: "array", items: { type: "string" } }
          }
        }
      });

      if (extractionResult.status === "success") {
        const prompt = `Based on the following document content, generate 10 educational flashcards:

Content: ${extractionResult.output.content}

Create flashcards that test understanding of the main concepts, formulas, definitions, and key points from this document.
Each card should have a clear question and detailed answer.`;

        const response = await InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              cards: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    question: { type: "string" },
                    answer: { type: "string" },
                  },
                  required: ["question", "answer"],
                },
              },
            },
            required: ["cards"],
          },
        });

        if (response && response.cards && response.cards.length > 0) {
          const newSet = { title: `Flashcards from: ${uploadedFile.name}`, subject: 'general', cards: response.cards };
          setFlashcardSet(newSet);
          setCurrentCardIndex(0);
          setFlippedStates(new Array(response.cards.length).fill(false));
        }
      }
    } catch (e) {
      console.error("Failed to generate flashcards from file", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const result = await UploadFile({ file });
      setUploadedFile({ name: file.name, url: result.file_url });
    } catch (error) {
      console.error("File upload failed:", error);
    }
  };
  
  const handleFlip = (index) => {
    const newFlippedStates = [...flippedStates];
    newFlippedStates[index] = !newFlippedStates[index];
    setFlippedStates(newFlippedStates);
  };
  
  const nextCard = () => {
    if (flashcardSet && flashcardSet.cards.length > 0) {
      setCurrentCardIndex((prev) => (prev + 1) % flashcardSet.cards.length);
    }
  };
  
  const prevCard = () => {
    if (flashcardSet && flashcardSet.cards.length > 0) {
      setCurrentCardIndex((prev) => (prev - 1 + flashcardSet.cards.length) % flashcardSet.cards.length);
    }
  };
  
  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Layers className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text">AI Flashcard Studio</h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300">Create study cards from any content - topics, documents, or web pages</p>
        </motion.div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="topic" className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              Topic
            </TabsTrigger>
            <TabsTrigger value="file" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Document
            </TabsTrigger>
            <TabsTrigger value="url" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Web Page
            </TabsTrigger>
          </TabsList>

          <TabsContent value="topic" className="space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="E.g., 'Machine Learning Algorithms', 'Quantum Physics', 'Data Structures'" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && generateFlashcardsFromTopic()}
                disabled={isLoading}
                className="text-lg"
              />
              <Button onClick={generateFlashcardsFromTopic} disabled={isLoading || !topic} className="px-6">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Brain className="w-4 h-4"/>}
                <span className="ml-2 hidden sm:inline">Generate</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="file" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                />
                <Button asChild className="w-full">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    {uploadedFile ? uploadedFile.name : 'Upload Document (PDF, DOC, TXT)'}
                  </label>
                </Button>
              </div>
              <Button 
                onClick={generateFlashcardsFromFile} 
                disabled={isLoading || !uploadedFile}
                className="px-6"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <FileText className="w-4 h-4"/>}
                <span className="ml-2">Generate</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="url" className="space-y-4">
            <div className="flex gap-2">
              <Input 
                placeholder="https://example.com/article-or-tutorial" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && generateFlashcardsFromUrl()}
                disabled={isLoading}
                className="text-lg"
              />
              <Button onClick={generateFlashcardsFromUrl} disabled={isLoading || !url} className="px-6">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Globe className="w-4 h-4"/>}
                <span className="ml-2 hidden sm:inline">Generate</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="relative min-h-96">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="absolute inset-0 flex flex-col items-center justify-center"
              >
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4"/>
                <p className="text-lg font-medium">Creating your flashcards...</p>
                <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
              </motion.div>
            ) : flashcardSet && flashcardSet.cards.length > 0 ? (
              <motion.div 
                key="flashcard"
                initial={{ opacity: 0, scale: 0.8 }} 
                animate={{ opacity: 1, scale: 1 }} 
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-full max-w-2xl mx-auto"
              >
                <Flashcard 
                  card={flashcardSet.cards[currentCardIndex]}
                  isFlipped={flippedStates[currentCardIndex]}
                  onFlip={() => handleFlip(currentCardIndex)}
                />
                
                <div className="flex justify-between items-center mt-6">
                  <Button variant="outline" onClick={prevCard} disabled={flashcardSet.cards.length <= 1}>
                    Previous
                  </Button>
                  <div className="text-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                      {currentCardIndex + 1} / {flashcardSet.cards.length}
                    </span>
                    <p className="text-sm text-gray-500 mt-1">{flashcardSet.title}</p>
                  </div>
                  <Button variant="outline" onClick={nextCard} disabled={flashcardSet.cards.length <= 1}>
                    Next
                  </Button>
                </div>

                <div className="text-center mt-8">
                  <Button 
                    variant="secondary" 
                    onClick={() => {
                      if (activeTab === 'topic') generateFlashcardsFromTopic();
                      else if (activeTab === 'file') generateFlashcardsFromFile();
                      else if (activeTab === 'url') generateFlashcardsFromUrl();
                    }}
                    disabled={isLoading}
                    className="px-6"
                  >
                    <RefreshCw className="w-4 h-4 mr-2"/>
                    Generate New Set
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
              >
                <Card className="max-w-2xl mx-auto">
                  <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-20 h-20 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl flex items-center justify-center mb-6">
                      <Layers className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Ready to Create Flashcards</h3>
                    <p className="text-gray-500 mb-4">Choose a method above to generate your study cards</p>
                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-400">
                      <div className="flex flex-col items-center">
                        <Brain className="w-6 h-6 mb-1" />
                        <span>From Topic</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <Upload className="w-6 h-6 mb-1" />
                        <span>From Document</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <Globe className="w-6 h-6 mb-1" />
                        <span>From Web</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}