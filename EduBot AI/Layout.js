
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/entities/User";
import { 
  Brain, 
  Home, 
  MessageSquare, 
  BookOpen, 
  User as UserIcon,
  Sun, 
  Moon, 
  LogOut,
  Menu,
  Flashlight,
  Users,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigationItems = [
  { title: "Home", url: createPageUrl("Landing"), icon: Home },
  { title: "Chat Tutor", url: createPageUrl("Chat"), icon: MessageSquare },
  { title: "Quiz Center", url: createPageUrl("Quiz"), icon: BookOpen },
  { title: "Simulations", url: createPageUrl("Simulations"), icon: Flashlight },
  { title: "Flashcards", url: createPageUrl("Flashcards"), icon: Layers },
  { title: "Community", url: createPageUrl("Community"), icon: Users },
  { title: "Profile", url: createPageUrl("Profile"), icon: UserIcon },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    // Apply theme to document
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const checkUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      setTheme(userData.theme_preference || 'light');
    } catch (error) {
      setUser(null);
    }
    setIsLoading(false);
  };

  const toggleTheme = async () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (user) {
      await User.updateMyUserData({ theme_preference: newTheme });
    }
  };

  const handleLogout = async () => {
    await User.logout();
    setUser(null);
  };

  const isLandingPage = currentPageName === "Landing";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-blue-900 dark:to-gray-800 flex items-center justify-center">
        <div className="animate-pulse flex items-center gap-3">
          <Brain className="w-8 h-8 text-blue-600 animate-bounce" />
          <span className="text-xl font-semibold text-gray-700 dark:text-gray-300">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-blue-900 dark:to-gray-800 transition-colors duration-300 ${theme}`}>
      <style>{`
        :root {
          --primary-blue: #1e40af;
          --primary-blue-light: #3b82f6;
          --accent-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          --glass-bg: rgba(255, 255, 255, 0.1);
          --glass-border: rgba(255, 255, 255, 0.2);
        }
        .dark {
          --glass-bg: rgba(0, 0, 0, 0.2);
          --glass-border: rgba(255, 255, 255, 0.1);
        }
        .glass-morphism {
          background: var(--glass-bg);
          backdrop-filter: blur(10px);
          border: 1px solid var(--glass-border);
        }
        .gradient-text {
          background: var(--accent-gradient);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      {!isLandingPage && (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-morphism">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link to={createPageUrl("Landing")} className="flex items-center gap-2 group">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-all duration-200">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold gradient-text">EduBot</span>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-1">
                {user && navigationItems.map((item) => (
                  <Link
                    key={item.title}
                    to={item.url}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                      location.pathname === item.url
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.title}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleTheme}
                  className="rounded-full"
                >
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </Button>
                
                {user ? (
                  <Button
                    variant="ghost"
                    onClick={handleLogout}
                    className="hidden md:flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                ) : (
                  <Button
                    onClick={() => User.login()}
                    className="hidden md:inline-flex bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    Login
                  </Button>
                )}

                {/* Mobile Menu */}
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                      <Menu className="w-5 h-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="right" className="w-72">
                    <div className="flex flex-col gap-4 mt-8">
                      {user && navigationItems.map((item) => (
                        <Link
                          key={item.title}
                          to={item.url}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                            location.pathname === item.url
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          <item.icon className="w-5 h-5" />
                          {item.title}
                        </Link>
                      ))}
                      
                      <div className="border-t pt-4">
                        {user ? (
                          <Button
                            variant="ghost"
                            onClick={() => {
                              handleLogout();
                              setIsMobileMenuOpen(false);
                            }}
                            className="w-full justify-start gap-3"
                          >
                            <LogOut className="w-5 h-5" />
                            Logout
                          </Button>
                        ) : (
                          <Button
                            onClick={() => {
                              User.login();
                              setIsMobileMenuOpen(false);
                            }}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600"
                          >
                            Login
                          </Button>
                        )}
                      </div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </nav>
      )}

      <main className={!isLandingPage ? 'pt-16' : ''}>
        {children}
      </main>
    </div>
  );
}
