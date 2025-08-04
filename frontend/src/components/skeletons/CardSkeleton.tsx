// --- START OF NEW FILE src/components/skeletons/CardSkeleton.tsx ---
'use client';

/**
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
 * It's used as a building block for more complex skeleton layouts.
 */
/**
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
/**
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
 * It's used as a building block for more complex skeleton layouts.
 */
 */
/**
/**
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
 * It's used as a building block for more complex skeleton layouts.
 */
 * It's used as a building block for more complex skeleton layouts.
 */
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
 * It's used as a building block for more complex skeleton layouts.
 */
interface CardSkeletonProps {
  className?: string;
}
 * It's used as a building block for more complex skeleton layouts.
interface CardSkeletonProps {
  className?: string;
}
 * A simple, reusable skeleton component that shows a pulsing, grey placeholder.
 * It's used as a building block for more complex skeleton layouts.
interface CardSkeletonProps {
export default function CardSkeleton({ className }: CardSkeletonProps) {
  return (
    <div
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        animate-pulse 
        ${className || ''}
      `}
    >
      <div className="space-y-4">
        {/* Placeholder for a title */}
        <div className="h-6 bg-saga-bg rounded w-3/4"></div>
        {/* Placeholder for content lines */}
        <div className="h-4 bg-saga-bg rounded w-5/6"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3 mt-2"></div>
      </div>
    </div>
  );
}
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        animate-pulse 
        ${className || ''}
        ${className ?? ''}
export default function CardSkeleton({ className }: CardSkeletonProps) {
  return (
    <div
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        animate-pulse 
        ${className || ''}
      `}
    >
      <div className="space-y-4">
        {/* Placeholder for a title */}
        <div className="h-6 bg-saga-bg rounded w-3/4"></div>
        {/* Placeholder for content lines */}
        <div className="h-4 bg-saga-bg rounded w-5/6"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3 mt-2"></div>
      </div>
    </div>
  );
}
}

export default function CardSkeleton({ className }: CardSkeletonProps) {
        ${className ?? ''}
    <div
      className={`
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        animate-pulse 
        ${className ?? ''}
      `}
        animate-pulse 
        ${className || ''}
      `}
    >
      <div className="space-y-4">
        {/* Placeholder for a title */}
        <div className="h-6 bg-saga-bg rounded w-3/4"></div>
        {/* Placeholder for content lines */}
        <div className="h-4 bg-saga-bg rounded w-5/6"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3 mt-2"></div>
      </div>
    </div>
  );
}
    <div
 * It's used as a building block for more complex skeleton layouts.
        ${className || ''}
    <div
    <div
      className={`
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        animate-pulse 
        ${className || ''}
      `}
    >
        animate-pulse 
        ${className || ''}
      `}
    >
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        ${className || ''}
        ${className}
        ${className || ''}
      `}
      className={`
        bg-saga-surface p-6 rounded-lg border border-white/10
        ${className || ''}
        ${className || ''}
    >
      <div className="space-y-4">
mt-2
        <div className="h-6 bg-saga-bg rounded w-3/4"></div>
        {/* Placeholder for content lines */}
      </div>
    </div>
  );
        <div className="h-4 bg-saga-bg rounded w-5/6"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3"></div>
        <div className="h-8 bg-saga-bg rounded w-1/3 pt-2"></div>
      </div>
        <div className="h-8 bg-saga-bg rounded w-1/3 mt-2"></div>
  );
}
// --- END OF NEW FILE src/components/skeletons/CardSkeleton.tsx ---