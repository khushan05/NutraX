import React from 'react';

export const SkeletonCard = ({ 
  height = 'h-24' 
}: { height?: string }) => (
  <div className={`${height} bg-gray-200 rounded-3xl animate-pulse w-full`}/>
);

export const SkeletonText = ({ 
  width = 'w-32' 
}: { width?: string }) => (
  <div className={`h-4 ${width} bg-gray-200 rounded-full animate-pulse`}/>
);
