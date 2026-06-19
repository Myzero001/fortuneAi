import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ArrowLeft } from 'lucide-react';
import { Loading } from '../components/Loading';
import { ErrorAlert } from '../components/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { useHistory } from '../hooks/useHistory';

export const History: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    items,
    selectedItem,
    setSelectedItem,
    loading,
    error,
    setError,
    reload,
    viewDetail,
  } = useHistory();

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    reload();
  }, [user, navigate, reload]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-gray-600">Please login to view history</p>
      </div>
    );
  }

  if (selectedItem) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => setSelectedItem(null)}
            className="mb-6 flex items-center gap-2 text-primary hover:text-secondary transition"
          >
            <ArrowLeft size={20} />
            Back to History
          </button>

          <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Fortune Detail</h2>

            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              <div className="min-w-0">
                <p className="text-sm text-gray-600">Name</p>
                <p className="text-lg font-semibold text-gray-800 break-words">{selectedItem.name}</p>
              </div>
              <div className="min-w-0">
                <p className="text-sm text-gray-600">Date of Birth</p>
                <p className="text-lg font-semibold text-gray-800">{selectedItem.date_of_birth}</p>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-sm text-gray-600">Question</p>
              <p className="text-lg text-gray-800 break-words">{selectedItem.question}</p>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-4">Fortune Result</h3>
            <div className="space-y-4">
              {[
                { title: 'Summary', content: selectedItem.response.summary },
                { title: 'Career Outlook', content: selectedItem.response.career_outlook },
                { title: 'Financial Outlook', content: selectedItem.response.financial_outlook },
                { title: 'Relationship Outlook', content: selectedItem.response.relationship_outlook },
                { title: 'General Advice', content: selectedItem.response.general_advice },
              ].map((section, idx) => (
                <div key={idx} className="bg-purple-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-800 mb-2">{section.title}</h4>
                  <p className="text-gray-700">{section.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">Fortune History</h1>

        {error && <ErrorAlert message={error} onClose={() => setError('')} />}

        {loading ? (
          <Loading message="Loading history..." />
        ) : items.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <p className="text-gray-600 text-lg">No fortune history yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-md p-5 sm:p-6 hover:shadow-lg transition flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-semibold text-gray-800 break-words">{item.name}</p>
                  <p className="text-gray-600">DOB: {item.date_of_birth}</p>
                  <p className="text-gray-700 mt-2 break-words">{item.question}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => viewDetail(item.id)}
                  className="w-full sm:w-auto sm:ml-4 shrink-0 flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition"
                >
                  <Eye size={18} />
                  View
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
