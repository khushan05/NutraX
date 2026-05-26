import React from 'react';

export const ErrorState = () => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <span className="text-4xl">😕</span>
    <p className="font-semibold text-[#0F1117]">
      Something went wrong
    </p>
    <p className="text-sm text-[#6B7280] text-center">
      Please check your connection and try again
    </p>
    <button
      onClick={() => typeof window !== 'undefined' && window.location.reload()}
      className="bg-[#7B61FF] text-white rounded-2xl px-6 py-2.5 text-sm font-semibold mt-2"
    >
      Try Again
    </button>
  </div>
);
