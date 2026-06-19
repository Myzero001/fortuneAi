import React from 'react';
import { Sparkles } from 'lucide-react';
import { FortuneResponse } from '../types/fortune';

interface ResultCardProps {
  result: FortuneResponse;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const sections = [
    { title: 'Summary', content: result.summary, icon: '✨' },
    { title: 'Career Outlook', content: result.career_outlook, icon: '💼' },
    { title: 'Financial Outlook', content: result.financial_outlook, icon: '💰' },
    { title: 'Relationship Outlook', content: result.relationship_outlook, icon: '❤️' },
    { title: 'General Advice', content: result.general_advice, icon: '🌟' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-6 h-6 text-secondary" />
        <h2 className="text-2xl font-bold text-gray-800">Your Fortune</h2>
      </div>

      {sections.map((section, index) => (
        <div
          key={index}
          className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-5 sm:p-6 border border-purple-100 hover:shadow-md transition"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-2xl">{section.icon}</span>
            {section.title}
          </h3>
          <p className="text-gray-700 leading-relaxed break-words">{section.content}</p>
        </div>
      ))}
    </div>
  );
};
