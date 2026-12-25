import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  Lock,
  Mail,
} from 'lucide-react';

const DEMO_CREDENTIAL_LIST = [
  { label: 'Admin', email: 'admin@worksphere.io', pass: 'Admin@101', badge: 'bg-slate-900 text-white' },
  { label: 'Manager', email: 'manager@worksphere.io', pass: 'Manager@202', badge: 'bg-teal-700 text-white' },
  { label: 'Employee', email: 'rohan@worksphere.io', pass: 'Rohan@303', badge: 'bg-amber-100 text-amber-800' },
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-teal-50/40 to-slate-200 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-slate-900/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200/80">
        {/* Left Visual Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-60 h-60 rounded-full bg-teal-500/15 blur-2xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-20 w-60 h-60 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-10">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-900/40">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight">WorkSphere</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight leading-snug">
              Plan. Track. Deliver.
            </h1>
            <p className="mt-2.5 text-slate-300 text-sm">
              Role-based workspace for teams and projects.
            </p>
          </div>

          <div className="relative z-10 mt-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-4 space-y-2.5">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              Sprint Overview
            </span>
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5 text-center">
                <span className="block text-[10px] text-slate-400">To Do</span>
                <span className="text-base font-bold text-white">02</span>
              </div>
              <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5 text-center">
                <span className="block text-[10px] text-amber-300/90">Active</span>
                <span className="text-base font-bold text-amber-300">02</span>
              </div>
              <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5 text-center">
                <span className="block text-[10px] text-teal-300/90">Done</span>
                <span className="text-base font-bold text-teal-300">02</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-white">
          <div className="max-w-sm w-full mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in</h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Enter your email and password.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700 font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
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
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span>Forgot password? Ask Admin.</span>
              <button
                type="button"
                onClick={() => setShowDemoHelp((prev) => !prev)}
                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showDemoHelp ? 'Hide' : 'Test logins'}
              </button>
            </div>

            {showDemoHelp && (
              <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                {DEMO_CREDENTIAL_LIST.map((item) => (
                  <div
                    key={item.email}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className={`px-2 py-0.5 rounded-full font-bold ${item.badge}`}>
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-600">
                      {item.email} / {item.pass}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
