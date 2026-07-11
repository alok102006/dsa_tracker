import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTracker } from '../context/TrackerContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Code2, Mail, Lock, User, Clock, Calendar, Compass, ArrowRight } from 'lucide-react';

type Screen = 'splash' | 'login' | 'register' | 'setup';

export const Auth: React.FC = () => {
  const { loginUser, registerUser, completeProfileSetup } = useTracker();
  const navigate = useNavigate();

  const [screen, setScreen] = useState<Screen>('splash');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Profile setup states
  const [profileName, setProfileName] = useState('');
  const [preferredLang, setPreferredLang] = useState('Java');
  const [studyHours, setStudyHours] = useState(1);
  const [targetMonth, setTargetMonth] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginUser(email, password);
      if (res.success) {
        // If login succeeded, check if we need setup (no settings saved)
        const localSettings = localStorage.getItem('app_settings');
        if (!localSettings) {
          setProfileName(name || email.split('@')[0]);
          setScreen('setup');
        } else {
          navigate('/');
        }
      } else {
        setError(res.error || 'Invalid email or password. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerUser(name, email, password);
      if (res.success) {
        setProfileName(name);
        setScreen('setup');
      } else {
        setError(res.error || 'Email already exists or invalid details.');
      }
    } catch (err) {
      setError('An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await completeProfileSetup(
        profileName.trim() || 'Coder',
        preferredLang,
        studyHours,
        targetMonth || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      );
      navigate('/');
    } catch (err) {
      setError('Failed to save profile preferences.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12 relative overflow-hidden font-sans">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10 transition-all duration-300">
        
        {/* Logo Brand Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3.5 rounded-2xl bg-primary text-primary-foreground glow-primary mb-3">
            <Code2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
            DSA Placement Tracker
          </h1>
          <p className="text-muted-foreground text-xs mt-1">Accelerate your technical preparation, offline or online.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-danger/25 bg-danger/10 text-danger text-xs font-semibold">
            {error}
          </div>
        )}

        {/* 1. Splash Screen */}
        {screen === 'splash' && (
          <Card className="p-8 text-center flex flex-col items-center space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="p-4 rounded-full bg-primary/10 text-primary">
              <Compass className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Track & Sync Progress</h2>
              <p className="text-muted-foreground text-xs mt-2 leading-relaxed">
                Log problems solved, resources finished, and revisions due. Access your dashboard securely on any laptop, tablet, or phone with instant automated synchronization.
              </p>
            </div>
            <div className="w-full pt-4 space-y-3">
              <Button onClick={() => setScreen('login')} variant="primary" className="w-full justify-center py-2.5 font-bold gap-2">
                <span>Login to Account</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <button 
                onClick={() => setScreen('register')}
                className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-foreground py-2 transition-colors"
              >
                Create a new account
              </button>
            </div>
          </Card>
        )}

        {/* 2. Login Screen */}
        {screen === 'login' && (
          <Card className="p-8 animate-in fade-in slide-in-from-bottom duration-300">
            <h2 className="text-xl font-bold mb-6">Welcome Back</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <Button type="submit" variant="primary" className="w-full justify-center py-2.5 font-bold mt-2" disabled={loading}>
                {loading ? 'Logging in...' : 'Sign In'}
              </Button>

              <div className="pt-4 text-center">
                <span className="text-xs text-muted-foreground">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => setScreen('register')}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Create one
                </button>
              </div>
            </form>
          </Card>
        )}

        {/* 3. Register Screen */}
        {screen === 'register' && (
          <Card className="p-8 animate-in fade-in slide-in-from-bottom duration-300">
            <h2 className="text-xl font-bold mb-6">Create Account</h2>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Your Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <User className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <Button type="submit" variant="primary" className="w-full justify-center py-2.5 font-bold mt-2" disabled={loading}>
                {loading ? 'Creating...' : 'Register'}
              </Button>

              <div className="pt-4 text-center">
                <span className="text-xs text-muted-foreground">Already have an account? </span>
                <button
                  type="button"
                  onClick={() => setScreen('login')}
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Sign in
                </button>
              </div>
            </form>
          </Card>
        )}

        {/* 4. Profile Setup Screen */}
        {screen === 'setup' && (
          <Card className="p-8 animate-in fade-in zoom-in duration-300">
            <h2 className="text-xl font-bold mb-1">Set Up Profile</h2>
            <p className="text-xs text-muted-foreground mb-6">Initialize your learning targets and goal configurations.</p>
            
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Display Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={e => setProfileName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Preferred Language</label>
                <select
                  value={preferredLang}
                  onChange={e => setPreferredLang(e.target.value)}
                  className="w-full px-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary appearance-none cursor-pointer"
                >
                  <option value="Java">Java</option>
                  <option value="C++">C++</option>
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex justify-between">
                  <span>Daily Study Goal</span>
                  <span className="text-primary font-bold">{studyHours} {studyHours === 1 ? 'hour' : 'hours'}</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="8"
                    step="1"
                    value={studyHours}
                    onChange={e => setStudyHours(Number(e.target.value))}
                    className="w-full accent-primary h-1.5 bg-secondary rounded-lg cursor-pointer"
                  />
                  <Clock className="w-5 h-5 text-muted-foreground shrink-0" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Target Completion Month</label>
                <div className="relative">
                  <input
                    type="date"
                    value={targetMonth}
                    onChange={e => setTargetMonth(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-border rounded-xl bg-secondary text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    required
                  />
                  <Calendar className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                </div>
              </div>

              <Button type="submit" variant="primary" className="w-full justify-center py-2.5 font-bold mt-4" disabled={loading}>
                {loading ? 'Saving Preferences...' : 'Complete Profile Setup'}
              </Button>
            </form>
          </Card>
        )}

      </div>
    </div>
  );
};
