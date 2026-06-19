import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

// Official Google "G" mark, inlined to avoid depending on an icon-pack export.
const GoogleIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
    />
    <path
      fill="#34A853"
      d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z"
    />
    <path
      fill="#FBBC05"
      d="M3.97 10.71a5.41 5.41 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33z"
    />
    <path
      fill="#EA4335"
      d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3.01 2.33C4.67 5.16 6.66 3.58 9 3.58z"
    />
  </svg>
);

interface GoogleLoginButtonProps {
  label?: string;
  loadingLabel?: string;
  /** Extra classes for the button (e.g. 'w-full justify-center py-3'). */
  className?: string;
}

/**
 * Self-contained "Sign in with Google" button: handles the Firebase popup login,
 * a loading state, and an inline error message. Reused by the Header and the
 * Home login gate.
 */
export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  label = 'เข้าสู่ระบบด้วย Google',
  loadingLabel = 'กำลังเข้าสู่ระบบ...',
  className = '',
}) => {
  const { login } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      setError('');
      setIsLoggingIn(true);
      await login();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleLogin}
        disabled={isLoggingIn}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-300 text-gray-700 font-medium shadow-sm hover:bg-gray-50 transition disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      >
        <GoogleIcon />
        <span>{isLoggingIn ? loadingLabel : label}</span>
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
};
