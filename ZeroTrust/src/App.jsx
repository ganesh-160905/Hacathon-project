import React, { useState, useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Monitoring } from './components/Monitoring';
import { UserProfiles } from './components/UserProfiles';
import { LogOut, BarChart3, Users, Activity, Shield } from 'lucide-react';
import './App.css';

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [currentTab, setCurrentTab] = useState('dashboard');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLoginSuccess = (data) => {
    setUser(data.user);
    setIsLoggedIn(true);
    localStorage.setItem('user', JSON.stringify(data.user));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setCurrentTab('dashboard');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'users', label: 'User Profiles', icon: Users },
    { id: 'access', label: 'Access Control', icon: Shield }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <header className="bg-slate-800/80 backdrop-blur border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-white">🔐 ZeroTrust Monitor</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white font-medium">{user?.username}</p>
              <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-800 border-r border-slate-700 min-h-[calc(100vh-60px)] p-6">
          <nav className="space-y-2">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full px-4 py-3 rounded-lg font-medium transition flex items-center gap-3 ${
                    currentTab === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quick Stats */}
          <div className="mt-12 pt-6 border-t border-slate-700">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Backend</span>
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">Monitoring</span>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
          {currentTab === 'dashboard' && <Dashboard user={user} />}
          {currentTab === 'monitoring' && <Monitoring />}
          {currentTab === 'users' && <UserProfiles />}
          {currentTab === 'access' && <AccessControl user={user} />}
        </main>
      </div>
    </div>
  );
}

// Placeholder for Access Control component
function AccessControl({ user }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Access Control</h2>
        <p className="text-slate-400">Micro-segmentation and zero trust policies</p>
      </div>

      <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 text-center">
        <Shield className="w-16 h-16 text-blue-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">Zero Trust Micro-Segmentation</h3>
        <p className="text-slate-400 mb-6">Access control policies based on:</p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          {['User Role', 'Device Trust', 'Location', 'Time', 'Resource Type', 'Risk Score', 'Behavior', 'Department'].map(policy => (
            <div key={policy} className="bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <p className="text-slate-300 font-medium">{policy}</p>
            </div>
          ))}
        </div>

        <p className="text-slate-500 text-sm mt-8">
          All access decisions continuously verified against Zero Trust policies
        </p>
      </div>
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
