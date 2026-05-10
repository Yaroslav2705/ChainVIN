import type { InputHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export function Input({ label, error, id, className, ...props }: Props) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <input
        id={id}
        {...props}
        className={cn(
          'bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500',
          'focus:outline-none focus:border-blue-500 transition-colors',
          className,
        )}
      />
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}
