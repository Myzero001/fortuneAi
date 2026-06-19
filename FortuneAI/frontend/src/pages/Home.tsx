import React from 'react';
import { FortuneForm } from '../components/FortuneForm';
import { ResultCard } from '../components/ResultCard';
import { Loading } from '../components/Loading';
import { ErrorAlert } from '../components/ErrorAlert';
import { GoogleLoginButton } from '../components/GoogleLoginButton';
import { useAuth } from '../context/AuthContext';
import { useFortune } from '../hooks/useFortune';

export const Home: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { result, loading, error, generate, setError } = useFortune();

  // Wait for the initial auth check before deciding what to render.
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading message="กำลังโหลด..." />
      </div>
    );
  }

  // Require login before anyone can request a fortune.
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-5xl mb-4">🔮</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">เข้าสู่ระบบ Fortune AI</h1>
          <p className="text-gray-600 mb-6">
            กรุณาเข้าสู่ระบบด้วยบัญชี Google เพื่อรับคำทำนายเฉพาะตัวของคุณ
          </p>
          <GoogleLoginButton className="w-full justify-center py-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-6 sm:py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Form Side */}
          <FortuneForm onSubmit={generate} isLoading={loading} />

          {/* Result Side */}
          <div className="w-full">
            {loading && <Loading message="กำลังทำนายดวงของคุณ..." />}
            {error && !loading && <ErrorAlert message={error} onClose={() => setError('')} />}
            {result && !loading && <ResultCard result={result} />}
            {!result && !loading && !error && (
              <div className="text-center text-gray-500 py-12 w-full">
                <p className="text-lg">กรอกฟอร์มแล้วกดส่งเพื่อดูคำทำนายของคุณ</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
