// src/components/common/ProtectedRoute.tsx

import { Navigate } from 'react-router-dom';
import { useUserStore } from '@/store/userStore';

interface Props {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  const isLoggedIn = useUserStore((s) => s.isLoggedIn());
  if (!isLoggedIn) return <Navigate to="/" replace />;
  return <>{children}</>;
}
