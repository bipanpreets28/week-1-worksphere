import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const DEMO_CREDENTIAL_LIST = [
  { label: 'Admin', name: 'Aarav Mehta', email: 'admin@worksphere.io', pass: 'Admin@101', badge: 'bg-slate-900 text-white' },
  { label: 'Manager', name: 'Priya Sharma', email: 'manager@worksphere.io', pass: 'Manager@202', badge: 'bg-teal-700 text-white' },
  { label: 'Employee', name: 'Rohan Verma', email: 'rohan@worksphere.io', pass: 'Rohan@303', badge: 'bg-amber-100 text-amber-800' },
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
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-slate-900/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200/80">
        {/* Left Visual Showcase Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-teal-500/15 blur-2xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-900/40">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-xl tracking-tight">WorkSphere</span>
                <span className="block text-[11px] text-teal-300/90 font-medium tracking-wide uppercase">
                  Enterprise Workspace
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-teal-200 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Role-Based Project &amp; Task Suite
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Coordinate projects. Deliver with clarity.
            </h1>
            <p className="mt-3 text-slate-300 text-sm sm:text-base leading-relaxed">
              Manage teams, track Kanban sprints, and monitor delivery metrics across
              Admin, Manager, and Employee workflows.
            </p>
          </div>

          {/* Mini Workspace Preview Card */}
          <div className="relative z-10 mt-8 space-y-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Live Sprint Snapshot</span>
                <span className="text-teal-300 font-medium">Kanban Flow</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-slate-400">To Do</span>
                  <span className="text-lg font-bold text-white">02</span>
                </div>
                <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-amber-300/90">In Progress</span>
                  <span className="text-lg font-bold text-amber-300">02</span>
                </div>
                <div className="rounded-xl bg-slate-800/80 border border-white/10 p-2.5">
                  <span className="block text-[10px] uppercase text-teal-300/90">Completed</span>
                  <span className="text-lg font-bold text-teal-300">02</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              {[
                'Admin controls roles, members, passwords & history restore',
                'Managers assign tasks to individuals or the whole team',
                'Employees update sprint progress from To Do to Completed',
              ].map((line) => (
                <div key={line} className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-6 p-8 sm:p-11 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto">
            <div className="mb-7">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-100 px-2.5 py-1 rounded-md mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                Secure Member Sign-In
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Enter your workspace email and personal password to continue.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Work Email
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
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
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
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-300 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-teal-500/15 focus:border-teal-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 disabled:opacity-60 text-white font-semibold text-sm shadow-lg shadow-teal-700/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>{submitting ? 'Signing In...' : 'Sign In to Workspace'}</span>
                {!submitting && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <p className="text-xs text-slate-500">
                Forgot your password? Ask your <strong className="text-slate-700">Admin</strong> to reset it from the Team page.
              </p>

              <button
                type="button"
                onClick={() => setShowDemoHelp((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showDemoHelp ? 'Hide starter test credentials' : 'View starter test credentials'}
              </button>

              {showDemoHelp && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  {DEMO_CREDENTIAL_LIST.map((item) => (
                    <div
                      key={item.email}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badge}`}>
                          {item.label}
                        </span>
                        <span className="font-medium text-slate-700">{item.name}</span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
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
    </div>
  );
}
