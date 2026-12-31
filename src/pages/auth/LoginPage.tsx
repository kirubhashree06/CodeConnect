import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  Users,
  Code2,
  CheckCircle2,
  Lock,
  BookOpen,
  MessageSquareMore,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { UserRole } from '../../types';
import { DEMO_CREDENTIALS } from '../../data/mockData';
import { BrandMark } from '../../components/common/BrandMark';
import { copyTextToClipboard, getDashboardPathForRole } from '../../utils/format';

interface RoleOption {
  role: UserRole;
  label: string;
  heading: string;
  subtitle: string;
  name: string;
  email: string;
  password: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  activeCardClass: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    role: 'ADMIN',
    label: 'Admin Login',
    heading: 'Administrator Portal',
    subtitle: 'Manage employees, platform governance, moderation, and analytics.',
    name: DEMO_CREDENTIALS.ADMIN.name,
    email: DEMO_CREDENTIALS.ADMIN.email,
    password: DEMO_CREDENTIALS.ADMIN.password,
    icon: Shield,
    accentClass: 'text-[#8B5CF6] bg-[#8B5CF6]/10',
    activeCardClass: 'border-[#8B5CF6] bg-[#8B5CF6]/[0.06] ring-2 ring-[#8B5CF6]/15',
  },
  {
    role: 'TEAM_LEADER',
    label: 'Team Leader Login',
    heading: 'Team Leader Console',
    subtitle: 'Review team contributions, velocity analytics, and reported content.',
    name: DEMO_CREDENTIALS.TEAM_LEADER.name,
    email: DEMO_CREDENTIALS.TEAM_LEADER.email,
    password: DEMO_CREDENTIALS.TEAM_LEADER.password,
    icon: Users,
    accentClass: 'text-[#3B82F6] bg-[#3B82F6]/10',
    activeCardClass: 'border-[#3B82F6] bg-[#3B82F6]/[0.06] ring-2 ring-[#3B82F6]/15',
  },
  {
    role: 'DEVELOPER',
    label: 'Developer Login',
    heading: 'Developer Workspace',
    subtitle: 'Share code snippets, ask technical questions, and bookmark solutions.',
    name: DEMO_CREDENTIALS.DEVELOPER.name,
    email: DEMO_CREDENTIALS.DEVELOPER.email,
    password: DEMO_CREDENTIALS.DEVELOPER.password,
    icon: Code2,
    accentClass: 'text-[#111827] bg-slate-200/70',
    activeCardClass: 'border-[#111827] bg-slate-100 ring-2 ring-[#111827]/10',
  },
];

interface HeroSnippet {
  id: 'ts' | 'py' | 'sql';
  label: string;
  file: string;
  meta: string;
  content: React.ReactNode;
}

const HERO_SNIPPETS: HeroSnippet[] = [
  {
    id: 'ts',
    label: 'TypeScript',
    file: 'fetchWithRetry.ts',
    meta: 'TypeScript · Shared by Kavitha S',
    content: (
      <>
        <span className="syn-keyword">export async function</span>{' '}
        <span className="syn-fn">fetchWithRetry</span>(url: <span className="syn-type">string</span>) {'{'}{'\n'}
        {'  '}<span className="syn-keyword">for</span> (<span className="syn-keyword">let</span> i = <span className="syn-number">0</span>; i &lt; <span className="syn-number">3</span>; i++) {'{'}{'\n'}
        {'    '}<span className="syn-keyword">const</span> res = <span className="syn-keyword">await</span> <span className="syn-fn">fetch</span>(url);{'\n'}
        {'    '}<span className="syn-keyword">if</span> (res.ok) <span className="syn-keyword">return</span> res;{'\n'}
        {'  }'}{'\n'}
        {'}'}
      </>
    ),
  },
  {
    id: 'py',
    label: 'Python',
    file: 'cache_decorator.py',
    meta: 'Python · Shared by Marcus C',
    content: (
      <>
        <span className="syn-keyword">from</span> functools <span className="syn-keyword">import</span> lru_cache{'\n'}
        {'\n'}
        @<span className="syn-fn">lru_cache</span>(maxsize=<span className="syn-number">256</span>){'\n'}
        <span className="syn-keyword">def</span> <span className="syn-fn">resolve_team</span>(user_id: <span className="syn-type">int</span>):{'\n'}
        {'    '}<span className="syn-keyword">return</span> repo.<span className="syn-fn">find_team_by_user</span>(user_id)
      </>
    ),
  },
  {
    id: 'sql',
    label: 'SQL',
    file: 'top_contributors.sql',
    meta: 'SQL · Shared by Elena R',
    content: (
      <>
        <span className="syn-keyword">SELECT</span> u.name, <span className="syn-fn">COUNT</span>(s.id) <span className="syn-keyword">AS</span> snippets{'\n'}
        <span className="syn-keyword">FROM</span> users u{'\n'}
        <span className="syn-keyword">JOIN</span> snippets s <span className="syn-keyword">ON</span> s.author_id = u.id{'\n'}
        <span className="syn-keyword">GROUP BY</span> u.id{'\n'}
        <span className="syn-keyword">ORDER BY</span> snippets <span className="syn-keyword">DESC LIMIT</span> <span className="syn-number">5</span>;
      </>
    ),
  },
];

interface LoginPageProps {
  initialRole?: UserRole;
}

export function LoginPage({ initialRole = 'DEVELOPER' }: LoginPageProps) {
  const { login } = useAuth();
  const { showToast } = useAppData();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const activeOption = ROLE_OPTIONS.find((opt) => opt.role === selectedRole) || ROLE_OPTIONS[2];
  const [heroSnippetId, setHeroSnippetId] = useState<'ts' | 'py' | 'sql'>('ts');
  const activeHeroSnippet = HERO_SNIPPETS.find((s) => s.id === heroSnippetId) || HERO_SNIPPETS[0];

  const [email, setEmail] = useState(activeOption.email);
  const [password, setPassword] = useState(activeOption.password);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [copiedField, setCopiedField] = useState<'email' | 'password' | null>(null);

  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

  const handleSelectRole = (role: UserRole) => {
    const next = ROLE_OPTIONS.find((opt) => opt.role === role);
    if (!next) return;
    setSelectedRole(role);
    setEmail(next.email);
    setPassword(next.password);
    setError('');
    setForgotMode(false);
    setResetSent(false);
  };

  const handleFillCredentials = () => {
    setEmail(activeOption.email);
    setPassword(activeOption.password);
    setError('');
    showToast(`Filled ${activeOption.label} demo credentials.`, 'info');
  };

  const handleCopy = async (value: string, field: 'email' | 'password') => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await login({
        email,
        password,
        expectedRole: selectedRole,
        rememberMe,
      });

      if (!result.success || !result.user || !result.role) {
        setSubmitting(false);
        setError(result.error || 'Unable to sign in. Please verify your credentials.');
        return;
      }

      showToast(`Welcome back, ${result.user.name}!`);
      navigate(getDashboardPathForRole(result.role), { replace: true });
    } catch {
      setSubmitting(false);
      setError('Unable to sign in. Please verify your credentials.');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your company email address.');
      return;
    }
    setError('');
    setResetSent(true);
    showToast('Password reset simulation complete.', 'info');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100">
      {/* Left branding & developer workspace visual */}
      <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-6 flex-col justify-between overflow-hidden bg-[#111827] text-white p-10 xl:p-14">
        {/* Subtle grid & radial accent wash */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-[#3B82F6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-3xl" />

        <div className="relative z-10">
          <BrandMark inverted />
        </div>

        <div className="relative z-10 my-auto py-8 max-w-xl space-y-7">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-[#60A5FA]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Enterprise Engineering Portal
            </span>
            <h1 className="mt-4 text-4xl xl:text-[44px] font-bold tracking-tight leading-[1.1] text-white">
              One hub for internal code, answers, and team knowledge.
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
              CodeConnect helps software engineers share reusable snippets, troubleshoot production issues together, and keep architectural standards searchable across every squad.
            </p>
          </div>

          {/* Interactive developer-themed preview card */}
          <div className="rounded-2xl border border-slate-700/80 bg-[#1E293B]/90 p-5 shadow-2xl shadow-black/30 backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70 pb-3">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Code2 className="h-4 w-4 text-[#60A5FA]" />
                <span className="font-mono font-medium">{activeHeroSnippet.file}</span>
              </div>
              <div className="flex items-center gap-1 rounded-lg bg-[#0F172A]/80 p-0.5" role="tablist" aria-label="Preview code language">
                {HERO_SNIPPETS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={heroSnippetId === item.id}
                    onClick={() => setHeroSnippetId(item.id)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                      heroSnippetId === item.id
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-400">{activeHeroSnippet.meta}</p>
            <pre className="mt-2.5 overflow-x-auto font-mono text-[12px] leading-6 text-slate-200 min-h-[132px]">
              <code>{activeHeroSnippet.content}</code>
            </pre>
            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-slate-700/70 pt-3.5 text-[12px] text-slate-300">
              <div className="rounded-lg bg-[#0F172A]/60 px-3 py-2">
                <p className="font-mono text-sm font-semibold text-white">13+</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <BookOpen className="h-3 w-3 text-[#8B5CF6]" />
                  Snippets
                </p>
              </div>
              <div className="rounded-lg bg-[#0F172A]/60 px-3 py-2">
                <p className="font-mono text-sm font-semibold text-white">10+</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <MessageSquareMore className="h-3 w-3 text-[#3B82F6]" />
                  Q&amp;As
                </p>
              </div>
              <div className="rounded-lg bg-[#0F172A]/60 px-3 py-2">
                <p className="font-mono text-sm font-semibold text-white">15+</p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  Solutions
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0F172A]/50 px-3 py-2.5">
              <Lock className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" />
              <span>Role-based portals</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0F172A]/50 px-3 py-2.5">
              <BookOpen className="h-3.5 w-3.5 text-[#8B5CF6] shrink-0" />
              <span>Curated playbooks</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0F172A]/50 px-3 py-2.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>Verified answers</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          CodeConnect · Frontend demonstration workspace stored locally in your browser
        </p>
      </div>

      {/* Right login card panel */}
      <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[490px]">
          <div className="lg:hidden mb-6 flex items-center justify-between">
            <BrandMark />
            <span className="text-xs font-medium text-slate-500">Internal Portal</span>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-[#1E293B] bg-white dark:bg-[#111827] p-6 sm:p-8 shadow-sm shadow-slate-900/[0.04] dark:shadow-black/30">
            {!forgotMode ? (
              <>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] dark:text-white">
                    Welcome to CodeConnect
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                    Select your role workspace and sign in with your company credentials.
                  </p>
                </div>

                {/* Role selection cards */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="Select login role">
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = selectedRole === option.role;
                    return (
                      <button
                        key={option.role}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectRole(option.role)}
                        className={`flex flex-row sm:flex-col items-center sm:items-start gap-2.5 sm:gap-2 rounded-xl border p-3 text-left transition-all duration-150 ${
                          isSelected
                            ? option.activeCardClass
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${option.accentClass}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0F172A] leading-tight">
                            {option.label.replace(' Login', '')}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                            {option.name}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Active role header banner */}
                <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-4 py-3 transition-all duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      {activeOption.label} · {activeOption.heading}
                    </p>
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{activeOption.subtitle}</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="username"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={activeOption.email}
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                      required
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="login-password" className="text-xs font-medium text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(true);
                          setResetSent(false);
                          setError('');
                        }}
                        className="text-xs font-medium text-[#3B82F6] hover:text-blue-700 transition-colors"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Enter password"
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition-colors"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#3B82F6] focus:ring-[#3B82F6]"
                    />
                    <span className="text-xs text-slate-600">Remember me on this browser</span>
                  </label>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting || undefined}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#111827] dark:bg-[#3B82F6] px-4 text-sm font-semibold text-white transition-all hover:bg-[#1E293B] dark:hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in as {activeOption.label.replace(' Login', '')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Demo credentials box */}
                <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Demo credentials ({activeOption.name})
                    </p>
                    <button
                      type="button"
                      onClick={handleFillCredentials}
                      className="text-xs font-medium text-[#3B82F6] hover:text-blue-700 hover:underline whitespace-nowrap"
                    >
                      Use credentials
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Email</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeOption.email, 'email')}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#0F172A] hover:text-[#3B82F6]"
                      >
                        <span>{activeOption.email}</span>
                        {copiedField === 'email' ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-400" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Password</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(activeOption.password, 'password')}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#0F172A] hover:text-[#3B82F6]"
                      >
                        <span>{activeOption.password}</span>
                        {copiedField === 'password' ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  Reset your password
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Enter your company email address. Because this is a frontend-only demo, reset instructions are simulated locally.
                </p>

                {resetSent ? (
                  <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    Reset link simulated for <span className="font-mono font-medium">{email}</span>. You can return and sign in using the demo password <span className="font-mono font-semibold">{activeOption.password}</span>.
                  </div>
                ) : (
                  <form onSubmit={handleForgotSubmit} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                        Company email
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#0F172A] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                        required
                      />
                    </div>
                    {error && <p className="text-xs text-rose-600">{error}</p>}
                    <button
                      type="submit"
                      className="h-11 w-full rounded-lg bg-[#3B82F6] text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
                    >
                      Send reset instructions
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setError('');
                  }}
                  className="mt-6 text-sm font-medium text-slate-600 hover:text-[#0F172A] transition-colors"
                >
                  Back to sign in
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
