import React from 'react';

export const SkeletonCard = ({ 
  height = 'h-24' 
}: { height?: string }) => {
  console.log("SKELETON_RENDERED", { type: 'card' });
  return <div className={`${height} bg-gray-200 rounded-3xl animate-pulse w-full`}/>;
};

export const SkeletonText = ({ 
  width = 'w-32' 
}: { width?: string }) => {
  console.log("SKELETON_RENDERED", { type: 'text' });
  return <div className={`h-4 ${width} bg-gray-200 rounded-full animate-pulse`}/>;
};
