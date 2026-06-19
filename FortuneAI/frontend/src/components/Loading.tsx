import React from 'react';
import { Loader } from 'lucide-react';

interface LoadingProps {
  message?: string;
}

export const Loading: React.FC<LoadingProps> = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader className="w-8 h-8 text-primary animate-spin mb-4" />
      <p className="text-gray-600">{message}</p>
    </div>
  );
};
