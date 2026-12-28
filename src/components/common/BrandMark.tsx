import { Code2 } from 'lucide-react';

interface BrandMarkProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, inverted = false, className = '' }: BrandMarkProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-white shadow-sm shadow-blue-900/20">
        <Code2 className="h-[18px] w-[18px]" strokeWidth={2.2} />
      </div>
      {!compact && (
        <span
          className={`text-[17px] font-bold tracking-tight whitespace-nowrap shrink-0 ${
            inverted ? 'text-white' : 'text-[#0F172A] dark:text-white'
          }`}
        >
          CodeConnect
        </span>
      )}
    </div>
  );
}
