interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-7 w-7',
  lg: 'h-12 w-12',
};

export default function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`animate-spin rounded-full border-[2.5px] border-gray-100 border-t-indigo-500 ${sizeClasses[size]}`}
      />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 gap-4">
      <div className="w-10 h-10 animate-spin rounded-full border-[3px] border-slate-800 border-t-indigo-400" />
      <p className="text-slate-500 text-sm animate-pulse">로딩 중...</p>
    </div>
  );
}
