import React, { useState } from 'react';
import {
  Briefcase,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { isWorkspaceEmail, REQUIRED_EMAIL_DOMAIN } from '../utils/workspaceEmail';

export default function LoginPage({ onLogin, onRegister, theme, onToggleTheme }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [team, setTeam] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register' && !fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError(`Please enter a valid ${REQUIRED_EMAIL_DOMAIN} email address.`);
      return;
    }
    if (!isWorkspaceEmail(email)) {
      setError(
        mode === 'register'
          ? `Account creation requires a ${REQUIRED_EMAIL_DOMAIN} email (e.g. yourname${REQUIRED_EMAIL_DOMAIN}).`
          : `Only ${REQUIRED_EMAIL_DOMAIN} accounts can sign in (e.g. yourname${REQUIRED_EMAIL_DOMAIN}).`
      );
      return;
    }
    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'login' && !password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await onRegister({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          team: team.trim() || 'Engineering',
        });
        setSuccessMsg(
          'Account request sent! A Manager or Admin will approve it before you can sign in.'
        );
        setFullName('');
        setTeam('');
        setEmail('');
        setPassword('');
        setMode('login');
      } else {
        await onLogin(email.trim(), password);
      }
    } catch (err) {
      setError(
        err.message ||
          (mode === 'register' ? 'Could not submit request.' : 'Invalid email or password.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EFEFF1] dark:bg-[#0B0B0D] flex flex-col items-center justify-center p-3 sm:p-8 relative overflow-x-clip transition-colors">
      {/* Top Bar / Subtle Theme Toggle */}
      <div className="w-full max-w-5xl flex justify-end mb-3 sm:mb-0 sm:w-auto sm:absolute sm:top-5 sm:right-5 z-20">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAFAFA] dark:bg-[#18181B] border border-zinc-300/80 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-sm hover:bg-white dark:hover:bg-zinc-800 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-zinc-600" />
          )}
          <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
        </button>
      </div>

      {/* Outer Soft Frame */}
      <div className="w-full max-w-5xl rounded-2xl sm:rounded-3xl bg-[#F5F5F7] dark:bg-[#131316] border border-zinc-200/90 dark:border-zinc-800/90 shadow-xl shadow-black/5 dark:shadow-black/50 p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* Left Clean Form Side */}
        <div className="lg:col-span-6 flex flex-col justify-center px-2 py-4 sm:px-10 sm:py-10">
          <div className="max-w-sm w-full mx-auto">
            {/* Brand Mark */}
            <div className="flex items-center gap-2.5 mb-7">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] dark:bg-zinc-100 flex items-center justify-center relative">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-white dark:text-zinc-900"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M4 5l4.2 14h2.5L12 12.6 13.3 19h2.5L20 5h-2.8l-2.6 9.5L13.1 7h-2.2l-1.5 7.5L6.8 5H4z" />
                </svg>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-600 border-2 border-[#F5F5F7] dark:border-[#131316]" />
              </div>
              <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-100">
                WorkSphere
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-6">
              {mode === 'login'
                ? 'Welcome back. Enter your workspace credentials.'
                : 'Request access. A Manager or Admin will approve your account.'}
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 px-3.5 py-2.5 text-xs sm:text-sm text-rose-700 dark:text-rose-300 font-medium"
              >
                {error}
              </div>
            )}
            {successMsg && (
              <div
                role="status"
                className="mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300 font-medium"
              >
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="fullName"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-[#222226] focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-400/20 focus:border-zinc-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="team"
                      className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                    >
                      Team / Department
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="team"
                        type="text"
                        value={team}
                        onChange={(e) => setTeam(e.target.value)}
                        placeholder="e.g. Frontend, Backend, QA"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-[#222226] focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-400/20 focus:border-zinc-500 transition-all"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                >
                  WorkSphere Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`yourname${REQUIRED_EMAIL_DOMAIN}`}
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-[#222226] focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-400/20 focus:border-zinc-500 transition-all"
                  />
                </div>
                {email.includes('@') && !isWorkspaceEmail(email) ? (
                  <p className="mt-1.5 text-[11px] font-medium text-rose-700 dark:text-rose-400">
                    Your email must end with <strong>{REQUIRED_EMAIL_DOMAIN}</strong> (example: yourname{REQUIRED_EMAIL_DOMAIN}).
                  </p>
                ) : (
                  <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                    Only <strong>{REQUIRED_EMAIL_DOMAIN}</strong> emails are accepted (e.g. yourname{REQUIRED_EMAIL_DOMAIN}).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Min 6 characters' : '••••••••'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-zinc-300/80 dark:border-zinc-700/80 bg-[#FAFAFA] dark:bg-[#1C1C20] text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:bg-white dark:focus:bg-[#222226] focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-400/20 focus:border-zinc-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-1 py-2.5 px-4 rounded-xl bg-[#18181B] hover:bg-[#27272A] dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-900 disabled:opacity-60 text-white font-semibold text-sm shadow-sm transition-colors"
              >
                {submitting
                  ? mode === 'register'
                    ? 'Submitting request...'
                    : 'Signing in...'
                  : mode === 'register'
                  ? 'Submit Join Request'
                  : 'Sign in'}
              </button>
            </form>

            <div className="mt-5 space-y-1.5 text-xs">
              <p className="text-zinc-500 dark:text-zinc-400">
                {mode === 'login' ? (
                  <>
                    Don&apos;t have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline"
                    >
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already approved?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
              <p className="text-zinc-500 dark:text-zinc-400">
                Forgot password? Contact your workspace{' '}
                <span className="font-medium text-zinc-700 dark:text-zinc-300">Admin</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Right Matte Obsidian Architectural Card (Arcana-inspired, zero purple) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#111113] border border-zinc-800/90 text-zinc-100 p-5 sm:p-9 flex flex-col justify-between relative overflow-hidden min-h-[280px] sm:min-h-[360px] lg:min-h-[420px]">
          {/* Subtle diagonal metallic warm-bronze light lines */}
          <div className="absolute -right-12 -top-12 w-72 h-2 rotate-[-38deg] bg-gradient-to-r from-transparent via-amber-400/20 to-transparent pointer-events-none" />
          <div className="absolute right-10 top-10 w-56 h-[1px] rotate-[-38deg] bg-gradient-to-r from-transparent via-white/15 to-transparent pointer-events-none" />

          {/* Geometric Emblem */}
          <div className="relative z-10 flex justify-center pt-1 pb-2 sm:pt-2 sm:pb-4">
            <svg
              viewBox="0 0 120 88"
              className="w-24 h-16 sm:w-32 sm:h-20 lg:w-36 lg:h-24 text-zinc-700/80"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 12h18l16 48 14-36h16L62 76H40L12 12z" fill="#2A2A2E" />
              <path d="M60 24h16l14 36 16-48h14L96 76H74L60 24z" fill="#1F1F23" />
              <polygon points="55,58 65,58 60,45" fill="#C87A35" fillOpacity="0.85" />
            </svg>
          </div>

          <div className="relative z-10 space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400/90">
                WorkSphere
              </span>
              <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight text-white mt-1">
                Welcome to WorkSphere
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mt-2 leading-relaxed max-w-md">
                Organize teams, assign leads, track Kanban sprints, and ship every project
                with clear role-based structure.
              </p>
              <p className="text-xs text-zinc-500 mt-3">
                Built for Admins, Managers, and Engineering Teams.
              </p>
            </div>

            {/* Bottom Elevated Matte Card */}
            <div className="rounded-2xl bg-[#222226] border border-zinc-700/50 p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                    Coordinate projects &amp; reach your team in seconds
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                    Dedicated project squads, team leads, shared project briefs, and live
                    sprint status in one calm workspace.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end pt-1">
                <div className="flex -space-x-2">
                  {[
                    { initials: 'AM', bg: 'bg-[#B45309]' },
                    { initials: 'PS', bg: 'bg-[#0F766E]' },
                    { initials: 'RV', bg: 'bg-[#0369A1]' },
                    { initials: 'SK', bg: 'bg-zinc-700' },
                  ].map((item) => (
                    <span
                      key={item.initials}
                      className={`w-7 h-7 rounded-full ${item.bg} border-2 border-[#222226] text-[10px] font-bold text-white flex items-center justify-center`}
                    >
                      {item.initials}
                    </span>
                  ))}
                  <span className="w-7 h-7 rounded-full bg-zinc-900 border-2 border-[#222226] text-[10px] font-bold text-amber-300 flex items-center justify-center">
                    +5
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
