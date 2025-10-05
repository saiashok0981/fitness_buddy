import React, { useState, useEffect } from 'react';
import { User, Award, Calendar, LogOut, Trophy, Medal, Shield } from 'lucide-react';
import { FirebaseService } from './firebase';

// ============================================
// FIREBASE CONFIG SETUP
// ============================================
// Replace these with your actual Firebase config values


// ============================================
// UTILITY FUNCTIONS
// ============================================
const calculateStreak = (checkInDates) => {
  if (!checkInDates.length) return 0;
  
  const sortedDates = [...checkInDates].sort((a, b) => new Date(b) - new Date(a));
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  // Check if streak is active (checked in today or yesterday)
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) return 0;
  
  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const diff = (new Date(sortedDates[i - 1]) - new Date(sortedDates[i])) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
};

// ============================================
// LOGIN/SIGNUP COMPONENT
// ============================================
const AuthScreen = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = isSignUp 
        ? await FirebaseService.signUp(email, password)
        : await FirebaseService.signIn(email, password);
      
      onLogin(user);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-purple-100 rounded-full mb-4">
            <Award className="w-12 h-12 text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">Gym Streak Tracker</h1>
          <p className="text-gray-600 mt-2">Build your fitness habit</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold py-3 rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Loading...' : (isSignUp ? 'Sign Up' : 'Sign In')}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================
// STREAK GRID COMPONENT (GitHub-style)
// ============================================
const StreakGrid = ({ checkInDates }) => {
  // Generate last 365 days
  const days = [];
  const today = new Date();
  
  for (let i = 364; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    days.push({
      date: dateStr,
      completed: checkInDates.includes(dateStr)
    });
  }

  // Group by weeks (7 days each)
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Calendar className="w-5 h-5" />
        Your Streak Calendar
      </h3>
      
      <div className="overflow-x-auto">
        <div className="inline-flex gap-1">
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="flex flex-col gap-1">
              {week.map((day, dayIdx) => (
                <div
                  key={dayIdx}
                  className={`w-3 h-3 rounded-sm ${
                    day.completed ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                  title={day.date}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 bg-gray-200 rounded-sm" />
          <div className="w-3 h-3 bg-green-300 rounded-sm" />
          <div className="w-3 h-3 bg-green-500 rounded-sm" />
          <div className="w-3 h-3 bg-green-700 rounded-sm" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
};

// ============================================
// BADGES COMPONENT
// ============================================
const BadgesDisplay = ({ streak }) => {
  const allBadges = [
    { name: 'Bronze', icon: Shield, color: 'text-orange-600', bgColor: 'bg-orange-100', days: 7 },
    { name: 'Silver', icon: Medal, color: 'text-gray-500', bgColor: 'bg-gray-100', days: 30 },
    { name: 'Gold', icon: Trophy, color: 'text-yellow-600', bgColor: 'bg-yellow-100', days: 100 }
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <Award className="w-5 h-5" />
        Your Badges
      </h3>
      
      <div className="grid grid-cols-3 gap-4">
        {allBadges.map((badge) => {
          const earned = streak >= badge.days;
          const Icon = badge.icon;
          
          return (
            <div
              key={badge.name}
              className={`flex flex-col items-center p-4 rounded-lg ${
                earned ? badge.bgColor : 'bg-gray-50'
              } ${earned ? '' : 'opacity-40'}`}
            >
              <Icon className={`w-12 h-12 mb-2 ${earned ? badge.color : 'text-gray-400'}`} />
              <span className="font-semibold text-sm">{badge.name}</span>
              <span className="text-xs text-gray-600">{badge.days} days</span>
              {earned && (
                <span className="text-xs text-green-600 font-medium mt-1">✓ Earned</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================
// DASHBOARD COMPONENT
// ============================================
const Dashboard = ({ user, onLogout }) => {
  const [checkInDates, setCheckInDates] = useState([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const hasCheckedInToday = checkInDates.includes(today);

  // Load check-ins on mount
  useEffect(() => {
    loadCheckIns();
    requestNotifications();
  }, []);

  const loadCheckIns = async () => {
    try {
      const dates = await FirebaseService.getCheckIns(user.uid);
      setCheckInDates(dates);
      setStreak(calculateStreak(dates));
    } catch (err) {
      console.error('Failed to load check-ins:', err);
    } finally {
      setLoading(false);
    }
  };

  const requestNotifications = async () => {
    const granted = await FirebaseService.requestNotificationPermission();
    if (granted) {
      console.log('Notifications enabled');
      // Schedule daily reminder (implement with Firebase Cloud Functions)
    }
  };

  const handleCheckIn = async () => {
    if (hasCheckedInToday) return;
    
    setCheckingIn(true);
    try {
      await FirebaseService.saveCheckIn(user.uid, new Date());
      await loadCheckIns();
    } catch (err) {
      console.error('Check-in failed:', err);
    } finally {
      setCheckingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white bg-opacity-20 rounded-full">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-semibold">{user.email}</h2>
              <p className="text-sm text-white text-opacity-80">Keep pushing!</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="bg-white rounded-xl p-8 shadow-lg text-center">
          <div className="inline-block p-4 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full mb-4">
            <Award className="w-16 h-16 text-purple-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-2">{streak}</h1>
          <p className="text-gray-600 text-lg">Day Streak</p>
          
          <button
            onClick={handleCheckIn}
            disabled={hasCheckedInToday || checkingIn}
            className={`mt-6 px-8 py-4 rounded-xl font-semibold text-lg transition-all ${
              hasCheckedInToday
                ? 'bg-green-100 text-green-700 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-xl'
            }`}
          >
            {hasCheckedInToday ? '✓ Checked In Today!' : checkingIn ? 'Checking In...' : 'Check In Today'}
          </button>
        </div>

        <BadgesDisplay streak={streak} />

        <StreakGrid checkInDates={checkInDates} />
      </div>
    </div>
  );
};

// ============================================
// MAIN APP COMPONENT
// ============================================
export default function GymStreakTracker() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    await FirebaseService.signOut();
    setUser(null);
  };

  return user ? (
    <Dashboard user={user} onLogout={handleLogout} />
  ) : (
    <AuthScreen onLogin={handleLogin} />
  );
}