// src/pages/admin/AdminLoginPage.tsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '@/store';
import apiClient from '@/services/api';
import toast from 'react-hot-toast';
import { Lock, Loader2 } from 'lucide-react';

const schema = z.object({
  email:    z.string().email(),
  password: z.string().min(6),
});

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { setAuth } = useAdminStore();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{email:string;password:string}>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: {email:string;password:string}) => {
    try {
      const res = await apiClient.post('/admin/auth/login', data);
      setAuth(res.data.admin, res.data.token);
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Invalid credentials.');
    }
  };

  const inp = (err?: boolean) =>
    `w-full h-12 px-4 rounded-[8px] border-[1.5px] text-[14px] font-sans text-stone outline-none transition-all
     ${err ? 'border-red-400 bg-red-50' : 'border-border bg-sand focus:border-tc focus:bg-white focus:shadow-[0_0_0_3px_rgba(181,69,27,.07)]'}`;

  return (
    <div className="min-h-screen bg-stone flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-tc rounded-xl flex items-center justify-center font-serif text-2xl text-white mx-auto mb-4 shadow-lg">SK</div>
          <h1 className="font-serif text-3xl text-white">Admin Login</h1>
          <p className="text-white/50 text-[13px] mt-1">Satish Kurelly Real Estate</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl p-7 shadow-xl space-y-4">
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Email</label>
            <input {...register('email')} type="email" className={inp(!!errors.email)} placeholder="admin@kurelly.com" autoFocus />
            {errors.email && <p className="text-[11px] text-red-500 mt-0.5">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-warm-2 mb-1.5">Password</label>
            <input {...register('password')} type="password" className={inp(!!errors.password)} placeholder="••••••••" />
            {errors.password && <p className="text-[11px] text-red-500 mt-0.5">{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting}
            className="w-full h-12 flex items-center justify-center gap-2 bg-tc text-white rounded-[8px] text-[14px] font-bold border-none cursor-pointer hover:bg-tc-2 transition-all shadow-[0_2px_8px_rgba(181,69,27,.25)] disabled:opacity-60 mt-2">
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
            {isSubmitting ? 'Signing In…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-white/30 text-[11px] mt-4">
          <a href="/" className="hover:text-white/60 transition-colors">← Return to website</a>
        </p>
      </div>
    </div>
  );
}
