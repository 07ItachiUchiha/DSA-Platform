import { useState } from 'react';
import { User, Edit3, Save, X, Calendar, Trophy, Target, Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/SupabaseAuthContext';
import { UserProgress } from '../types';

interface ProfileProps {
  userProgress: UserProgress;
  isOpen: boolean;
  onClose: () => void;
}

export function Profile({ userProgress, isOpen, onClose }: ProfileProps) {
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(user?.name || '');
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !user) return null;

  const handleSaveProfile = async () => {
    if (editedName.trim() === '') return;
    
    setIsUpdating(true);
    try {
      const success = await updateProfile({ name: editedName.trim() });
      if (success) {
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to update profile:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedName(user.name);
    setIsEditing(false);
  };

  const completionPercentage = Math.round((userProgress.completedQuestions / userProgress.totalQuestions) * 100);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-screen overflow-y-auto">
        <div className="sticky top-0 bg-white p-6 border-b border-gray-200 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-xl font-semibold text-gray-900">Profile</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="p-6">
          {/* Profile Header */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <img
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                alt={user.name}
                className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-gray-100"
              />
            </div>
            
            <div className="flex items-center justify-center space-x-2 mb-2">
              {isEditing ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    className="text-xl font-bold text-gray-900 bg-gray-50 border border-gray-300 rounded px-3 py-1 text-center"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveProfile}
                    disabled={isUpdating}
                    className="p-1 text-green-600 hover:text-green-700 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="p-1 text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold text-gray-900">{user.name}</h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 text-gray-500 hover:text-gray-700"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            
            <p className="text-gray-600">{user.email}</p>
            <div className="flex items-center justify-center text-sm text-gray-500 mt-2">
              <Calendar className="w-4 h-4 mr-1" />
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </div>
          </div>

          {/* Progress Overview */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl p-6 mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h4>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-white rounded-lg p-4 text-center">
                <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mx-auto mb-2">
                  <Target className="w-5 h-5 text-green-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{userProgress.completedQuestions}</div>
                <div className="text-sm text-gray-500">Completed</div>
              </div>
              
              <div className="bg-white rounded-lg p-4 text-center">
                <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mx-auto mb-2">
                  <Bookmark className="w-5 h-5 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{userProgress.bookmarkedQuestions}</div>
                <div className="text-sm text-gray-500">Bookmarked</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-4 text-center">
                <div className="flex items-center justify-center w-10 h-10 bg-orange-100 rounded-lg mx-auto mb-2">
                  <Trophy className="w-5 h-5 text-orange-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{userProgress.currentStreak}</div>
                <div className="text-sm text-gray-500">Day Streak</div>
              </div>
              
              <div className="bg-white rounded-lg p-4 text-center">
                <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mx-auto mb-2">
                  <User className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">{completionPercentage}%</div>
                <div className="text-sm text-gray-500">Complete</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Overall Progress</span>
                <span>{userProgress.completedQuestions} / {userProgress.totalQuestions}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h4>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Preferred Language:</span>
                <span className="font-semibold text-gray-900">{userProgress.preferredLanguage.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Longest Streak:</span>
                <span className="font-semibold text-gray-900">{userProgress.longestStreak} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Login:</span>
                <span className="font-semibold text-gray-900">
                  {new Date(user.lastLoginAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={logout}
              className="w-full bg-red-50 text-red-600 border border-red-200 py-3 px-4 rounded-lg font-semibold hover:bg-red-100 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
