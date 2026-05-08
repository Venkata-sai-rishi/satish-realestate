// src/App.tsx
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import AppRouter from '@/router';

export default function App() {
  return (
    <HelmetProvider>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: '"DM Sans", system-ui, sans-serif',
            fontSize: '13px',
            color: '#1c1917',
            boxShadow: '0 6px 20px rgba(28,25,23,0.12)',
            borderRadius: '10px',
            border: '1px solid #e8e0d8',
          },
          success: {
            iconTheme: { primary: '#b5451b', secondary: '#fff' },
          },
        }}
      />
    </HelmetProvider>
  );
}
