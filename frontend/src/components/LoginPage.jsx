import React, { useState } from 'react';
import { Eye, EyeOff, Layers, Lock, Mail } from 'lucide-react';

export default function LoginPage({ users, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const signInWithEmail = (rawEmail) => {
    const cleanEmail = rawEmail.trim().toLowerCase();
    const matchedUser = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (matchedUser) {
      onLogin(matchedUser);
      return;
    }

    const namePart = cleanEmail.split('@')[0].replace(/[._-]/g, ' ');
    const displayName = namePart
      .split(' ')
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');

    onLogin({
      id: Date.now(),
      fullName: displayName || 'Workspace User',
      email: cleanEmail,
      role: 'EMPLOYEE',
      team: 'General',
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Please enter your password (at least 4 characters).');
      return;
    }
    setError('');
    signInWithEmail(email);
  };

  const handleQuickFill = (demoUser) => {
    setError('');
    onLogin(demoUser);
  };

  const quickUsers = [
    users.find((u) => u.email === 'admin@worksphere.io') || users[0],
    users.find((u) => u.email === 'manager@worksphere.io') || users[1],
    users.find((u) => u.email === 'rohan@worksphere.io') || users[2],
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-7 sm:p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-lg bg-teal-700 flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">WorkSphere</h1>
            <p className="text-xs text-slate-500">Project &amp; Task Management</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold text-slate-900">Sign in</h2>
        <p className="text-sm text-slate-500 mt-0.5 mb-5">
          Enter your email and password to open your workspace.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@worksphere.io"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition-colors"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-2.5">
            Quick Demo Login (uses current assigned role):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {quickUsers.map((demo) => (
              <button
                key={demo.id}
                type="button"
                onClick={() => handleQuickFill(demo)}
                className="py-2 px-2.5 rounded-lg border border-slate-200 hover:border-teal-600 hover:bg-teal-50 text-left transition-colors"
              >
                <div className="text-xs font-semibold text-slate-800 truncate">
                  {demo.fullName.split(' ')[0]}
                </div>
                <div className="text-[11px] text-teal-700 font-medium">{demo.role}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
