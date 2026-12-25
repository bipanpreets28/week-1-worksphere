import React, { useState } from 'react';
import { Eye, EyeOff, HelpCircle, Layers, Lock, Mail } from 'lucide-react';

const DEMO_CREDENTIAL_LIST = [
  { label: 'Admin (Aarav)', email: 'admin@worksphere.io', pass: 'Admin@101' },
  { label: 'Manager (Priya)', email: 'manager@worksphere.io', pass: 'Manager@202' },
  { label: 'Employee (Rohan)', email: 'rohan@worksphere.io', pass: 'Rohan@303' },
];

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoHelp, setShowDemoHelp] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await onLogin(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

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
          Sign in with your own email and personal password.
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
                placeholder="Enter your password"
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
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200 space-y-2">
          <p className="text-xs text-slate-500">
            Forgot your password? Ask your <strong>Admin</strong> to reset it in the Team tab.
          </p>

          <button
            type="button"
            onClick={() => setShowDemoHelp((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showDemoHelp ? 'Hide starter credentials' : 'View starter test credentials'}
          </button>

          {showDemoHelp && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
              {DEMO_CREDENTIAL_LIST.map((item) => (
                <div key={item.email} className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <span className="text-slate-600 font-mono">
                    {item.email} / {item.pass}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
