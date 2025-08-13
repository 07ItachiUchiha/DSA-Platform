import { useState, useMemo } from 'react';
import { Header } from './components/Header';
import { ProgressCard } from './components/ProgressCard';
import { FilterBar } from './components/FilterBar';
import { TopicCard } from './components/TopicCard';
import { AuthModal } from './components/AuthModal';
import { Profile } from './components/Profile';
import { OnlineCompiler } from './components/OnlineCompiler';
import { DarkModeToggle } from './components/DarkModeToggle';
import { useSupabaseDSAProgress } from './hooks/useSupabaseDSAProgress';
import { AuthProvider, useAuth } from './contexts/SupabaseAuthContext';
import { User, LogIn, Code2, Home } from 'lucide-react';

function AppContent() {
  const { user, isAuthenticated } = useAuth();
  const { topics, userProgress, preferredLanguage, setPreferredLanguage, toggleCompleted, toggleBookmarked } = useSupabaseDSAProgress();
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'bookmarked' | 'pending'>('all');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTab, setActiveTab] = useState<'dsa' | 'compiler'>('dsa');

  const filteredTopics = useMemo(() => {
    return topics.filter(topic => {
      // Search filter
      const matchesSearch = searchTerm === '' || 
        topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        topic.questions.some(q => q.title.toLowerCase().includes(searchTerm.toLowerCase()));
      
      if (!matchesSearch) return false;
      
      // Status filter
      switch (filter) {
        case 'completed':
          return topic.questions.some(q => q.completed);
        case 'bookmarked':
          return topic.questions.some(q => q.bookmarked);
        case 'pending':
          return topic.questions.some(q => !q.completed);
        default:
          return true;
      }
    }).map(topic => ({
      ...topic,
      questions: topic.questions.filter(question => {
        const matchesSearch = searchTerm === '' || 
          question.title.toLowerCase().includes(searchTerm.toLowerCase());
        
        if (!matchesSearch) return false;
        
        switch (filter) {
          case 'completed':
            return question.completed;
          case 'bookmarked':
            return question.bookmarked;
          case 'pending':
            return !question.completed;
          default:
            return true;
        }
      })
    })).filter(topic => topic.questions.length > 0);
  }, [topics, searchTerm, filter]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Header 
        userProgress={userProgress} 
        selectedLanguage={preferredLanguage}
        onLanguageChange={setPreferredLanguage}
      />
      
      {/* Authentication Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full border border-gray-200"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Welcome back, {user?.name}!</p>
                    <p className="text-xs text-gray-500">Track your personalized progress</p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Sign in to track your personal progress</p>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <DarkModeToggle />
              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowProfile(true)}
                    className="flex items-center space-x-2 px-3 py-2 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-800 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span className="text-sm font-medium">Profile</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="text-sm font-medium">Sign In</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dsa')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'dsa'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Home className="w-4 h-4" />
                <span>DSA Practice</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('compiler')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'compiler'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Code2 className="w-4 h-4" />
                <span>Online Compiler</span>
              </div>
            </button>
          </nav>
        </div>
      </div>
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dsa' ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Master Data Structures & Algorithms
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
                Your comprehensive journey from zero to hero in <strong>{preferredLanguage.toUpperCase()}</strong>. Track your progress, bookmark important questions, and build your coding skills systematically.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                📊 Data Status: {topics.length} topics loaded with {topics.reduce((sum, topic) => sum + topic.questions.length, 0)} total questions
              </p>
              {isAuthenticated && (
                <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    🎯 Signed in as <strong>{user?.name}</strong> - Your progress is being saved automatically!
                  </p>
                </div>
              )}
            </div>
            
            <ProgressCard userProgress={userProgress} />
            
            <FilterBar
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              filter={filter}
              onFilterChange={setFilter}
            />
            
            <div className="space-y-6">
              {filteredTopics.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 dark:text-gray-500 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.044-5.709-2.573M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No topics found</h3>
                  <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filter criteria.</p>
                </div>
              ) : (
                filteredTopics.map((topic) => (
                  <TopicCard
                    key={topic.id}
                    topic={topic}
                    selectedLanguage={preferredLanguage}
                    onToggleCompleted={toggleCompleted}
                    onToggleBookmarked={toggleBookmarked}
                  />
                ))
              )}
            </div>
            
            <footer className="mt-16 py-8 border-t border-gray-200 dark:border-gray-700">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <p className="text-lg font-medium mb-2">Always remember why you started. All the very best! 🚀</p>
                <p className="text-sm">Keep coding, keep growing, and never give up on your journey to mastery.</p>
              </div>
            </footer>
          </>
        ) : (
          <OnlineCompiler />
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      {/* Profile Modal */}
      <Profile
        userProgress={userProgress}
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
