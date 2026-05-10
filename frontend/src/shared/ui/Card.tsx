import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

type Props = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className }: Props) {
  return (
    <div className={cn('bg-gray-800 rounded-xl border border-gray-700 p-6', className)}>
      {children}
    </div>
  );
}
