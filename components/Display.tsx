import React, { useEffect, useRef } from 'react';

interface DisplayProps {
  previous: string;
  current: string;
  isAiProcessing?: boolean;
  aiExplanation?: string;
}

const Display: React.FC<DisplayProps> = ({ previous, current, isAiProcessing, aiExplanation }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to end when typing
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [current]);

  return (
    <div className="flex flex-col items-end justify-end p-6 w-full min-h-[160px] bg-gradient-to-b from-gray-900 to-gray-850 rounded-3xl shadow-inner border border-gray-800 mb-6">
      <div className="text-gray-400 text-sm font-mono h-6 mb-1 overflow-hidden text-ellipsis whitespace-nowrap w-full text-right">
        {isAiProcessing ? (
          <span className="animate-pulse text-indigo-400 flex items-center justify-end gap-2">
            <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Thinking...
          </span>
        ) : (
          previous
        )}
      </div>
      
      <div 
        ref={scrollRef}
        className="text-white text-5xl font-light w-full text-right overflow-x-auto overflow-y-hidden whitespace-nowrap scrollbar-hide font-mono tracking-tight"
      >
        {current || '0'}
      </div>

      {aiExplanation && (
        <div className="mt-2 text-xs text-indigo-300 bg-indigo-900/30 px-2 py-1 rounded border border-indigo-500/20">
          {aiExplanation}
        </div>
      )}
    </div>
  );
};

export default Display;