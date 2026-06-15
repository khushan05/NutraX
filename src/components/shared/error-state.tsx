import React from 'react';
import { AlertCircle } from 'lucide-react';

export const ErrorState = () => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-2">
      <AlertCircle className="text-red-500" size={32} />
    </div>
    <p className="font-semibold text-[#0F1117]">
      Unable to Load Data
    </p>
    <p className="text-sm text-[#6B7280] text-center max-w-[200px]">
      We couldn&apos;t load your latest data right now. Please check your internet connection and try again.
    </p>
    <button
      onClick={() => typeof window !== 'undefined' && window.location.reload()}
      className="bg-[#7B61FF] text-white rounded-2xl px-6 py-2.5 text-sm font-semibold mt-4 shadow-lg shadow-purple-100"
    >
      Refresh
    </button>
  </div>
);
