import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Briefcase, User, Building2, Eye, EyeOff, Zap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { UserRole } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

type AuthMode = 'login' | 'register';

export function AuthPage() {
  const { login, register, demoLogin } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [role, setRole] = useState<UserRole>('candidate');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cardRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();
    tl.fromTo(heroRef.current, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out' });
    tl.fromTo(cardRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.2)' }, '-=0.4');
  }, []);

  useEffect(() => {
    gsap.fromTo(formRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
    );
  }, [mode, role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password, role);
      } else {
        await register(email, password, name, role, role === 'employer' ? companyName : undefined);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Authentication failed. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 flex">
      {/* Left hero panel */}
      <div ref={heroRef} className="hidden lg:flex flex-col justify-between w-1/2 bg-slate-900 p-14 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.08),transparent_60%)]" />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Briefcase size={16} className="text-white" />
            </div>
            <span className="text-white font-semibold text-lg">HireBoard</span>
          </div>

          <div>
            <p className="text-emerald-400 text-sm font-medium mb-4 tracking-wide uppercase">Connecting talent with opportunity</p>
            <h1 className="text-4xl font-bold text-white leading-tight mb-6">
              Your next career move<br />starts here.
            </h1>
            <p className="text-slate-400 text-base leading-relaxed max-w-sm">
              Access thousands of curated roles from top-tier companies, or find your next hire from a pool of exceptional candidates.
            </p>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[
            { value: '8,400+', label: 'Active Jobs' },
            { value: '2,100+', label: 'Companies' },
            { value: '94%', label: 'Placement Rate' },
          ].map(stat => (
            <div key={stat.label} className="bg-white/5 rounded-2xl p-4 border border-white/10">
              <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
              <div className="text-xs text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div ref={cardRef} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Briefcase size={13} className="text-white" />
            </div>
            <span className="font-semibold text-slate-900">HireBoard</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-slate-500 mb-8">
            {mode === 'login' ? "Sign in to access your dashboard." : "Get started in under 2 minutes."}
          </p>

          {/* Role toggle */}
          <div className="flex p-1 bg-slate-100 rounded-xl mb-6 gap-1">
            {(['candidate', 'employer'] as UserRole[]).map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={[
                  'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  role === r
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700',
                ].join(' ')}
              >
                {r === 'candidate' ? <User size={14} /> : <Building2 size={14} />}
                {r === 'candidate' ? 'Job Seeker' : 'Employer'}
              </button>
            ))}
          </div>

          <div ref={formRef}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'register' && (
                <Input
                  label="Full Name"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              )}
              {mode === 'register' && role === 'employer' && (
                <Input
                  label="Company Name"
                  placeholder="Acme Corp"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  required
                />
              )}
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                  {error}
                </div>
              )}

              <Button type="submit" fullWidth loading={loading} size="lg" className="mt-2">
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400">or</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <Button
              variant="outline"
              fullWidth
              size="lg"
              onClick={() => demoLogin(role)}
              className="border-dashed"
            >
              <Zap size={14} className="text-emerald-500" />
              Demo as {role === 'candidate' ? 'Job Seeker' : 'Employer'}
            </Button>
          </div>

          <p className="text-center text-sm text-slate-500 mt-6">
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="text-emerald-600 font-medium hover:text-emerald-700 transition-colors"
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
