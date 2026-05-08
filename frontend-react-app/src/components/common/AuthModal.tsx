// src/components/common/AuthModal.tsx

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, EyeOff, User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import toast from 'react-hot-toast';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
}

export default function AuthModal({ isOpen, initialMode = 'signup', onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp, login } = useUserStore();

  const reset = () => {
    setName(''); setEmail(''); setPassword(''); setLoading(false);
  };

  const switchMode = (m: 'login' | 'signup') => {
    setMode(m);
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (mode === 'signup' && !name)) return;
    setLoading(true);
    try {
      if (mode === 'signup') {
        await signUp(name, email, password);
        toast.success(`Welcome, ${name}! Your account is ready.`);
      } else {
        await login(email, password);
        toast.success('Welcome back!');
      }
      reset();
      onClose();
    } catch {
      toast.error('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone/60 backdrop-blur-sm z-[900]"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[901] flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-[420px] bg-white rounded-[20px] shadow-lg overflow-hidden">
              {/* Top accent bar */}
              <div className="h-1.5 bg-gradient-to-r from-tc via-tc-2 to-tc-3" />

              <div className="p-8">
                {/* Close */}
                <button
                  onClick={onClose}
                  className="absolute top-5 right-5 p-1.5 text-warm hover:text-stone rounded-lg hover:bg-sand transition-colors"
                >
                  <X size={16} />
                </button>

                {/* Logo mark */}
                <div className="w-11 h-11 bg-tc rounded-[12px] flex items-center justify-center font-serif text-[17px] text-white shadow-md mb-5">
                  SK
                </div>

                {/* Heading */}
                <h2 className="font-serif text-[26px] text-stone leading-tight mb-1">
                  {mode === 'signup' ? 'Create your account' : 'Welcome back'}
                </h2>
                <p className="text-[13px] text-warm mb-7">
                  {mode === 'signup'
                    ? 'Save homes, sign contracts, and more.'
                    : 'Log in to access your dashboard.'}
                </p>

                {/* Tab switcher */}
                <div className="flex gap-1 bg-sand rounded-lg p-1 mb-6">
                  {(['signup', 'login'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => switchMode(m)}
                      className={`flex-1 py-2 rounded-md text-[13px] font-semibold transition-all duration-200 ${
                        mode === m
                          ? 'bg-white text-stone shadow-xs'
                          : 'text-warm hover:text-stone'
                      }`}
                    >
                      {m === 'signup' ? 'Get Started' : 'Log In'}
                    </button>
                  ))}
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
                  {mode === 'signup' && (
                    <div className="relative">
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-2" />
                      <input
                        type="text"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="w-full pl-9 pr-4 py-3 bg-sand border border-border rounded-[10px] text-[13.5px] text-stone placeholder:text-warm-3 outline-none focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.09)] transition-all font-sans"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-2" />
                    <input
                      type="email"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full pl-9 pr-4 py-3 bg-sand border border-border rounded-[10px] text-[13.5px] text-stone placeholder:text-warm-3 outline-none focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.09)] transition-all font-sans"
                    />
                  </div>

                  <div className="relative">
                    <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-2" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full pl-9 pr-10 py-3 bg-sand border border-border rounded-[10px] text-[13.5px] text-stone placeholder:text-warm-3 outline-none focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.09)] transition-all font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-warm-2 hover:text-warm transition-colors"
                    >
                      {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 w-full flex items-center justify-center gap-2 py-3.5 bg-tc text-white rounded-[10px] text-[14px] font-semibold shadow-[0_2px_12px_rgba(181,69,27,.28)] hover:bg-tc-2 hover:shadow-[0_4px_16px_rgba(181,69,27,.36)] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {mode === 'signup' ? 'Create Account' : 'Log In'}
                        <ArrowRight size={14} />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-5 text-center text-[12px] text-warm">
                  {mode === 'signup' ? 'Already have an account? ' : "Don't have an account? "}
                  <button
                    onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
                    className="text-tc font-semibold hover:underline"
                  >
                    {mode === 'signup' ? 'Log in' : 'Sign up'}
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
