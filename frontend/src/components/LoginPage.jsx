import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { ROLE_META } from '../data/mockData';

const ROLES = ['Admin', 'Manager', 'Employee'];

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('manager@worksphere.io');
  const [password, setPassword] = useState('WorkSphere@123');
  const [role, setRole] = useState('Manager');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    onLogin({
      email: email.trim(),
      role,
      name: ROLE_META[role].name,
    });
  };

  const handleQuickDemo = (selectedRole) => {
    setRole(selectedRole);
    setEmail(ROLE_META[selectedRole].email);
    setPassword('WorkSphere@123');
    setError('');
    onLogin({
      email: ROLE_META[selectedRole].email,
      role: selectedRole,
      name: ROLE_META[selectedRole].name,
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-slate-200">
        {/* Left Brand Panel */}
        <div className="bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-teal-500/10 pointer-events-none" />
          <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-teal-500/10 pointer-events-none" />

          <div>
            <div className="inline-flex items-center gap-2.5 bg-teal-500/15 border border-teal-400/30 text-teal-300 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide mb-6">
              <Layers className="w-4 h-4" />
              WORKSPHERE ENTERPRISE
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Plan projects. Track Kanban workflows. Ship faster.
            </h1>
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Centralized project and task management built with role-based
              dashboards for Admins, Managers, and Employees.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-slate-800 pt-6">
            {[
              'Role-based views for Admin, Manager & Employee',
              'Live Kanban tracking across To Do, In Progress & Done',
              'Week 1 Full Stack Prototype — ReadyNest Corp.',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Sign in to WorkSphere</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your credentials or choose a demo role below.
            </p>
          </div>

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
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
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

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1.5">
                Workspace Role
              </label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
                >
                  {ROLES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2.5">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((demoRole) => (
                <button
                  key={demoRole}
                  type="button"
                  onClick={() => handleQuickDemo(demoRole)}
                  className="py-2 px-2.5 rounded-lg border border-slate-200 hover:border-teal-600 hover:bg-teal-50 text-xs font-semibold text-slate-700 hover:text-teal-800 transition-colors"
                >
                  {demoRole}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
