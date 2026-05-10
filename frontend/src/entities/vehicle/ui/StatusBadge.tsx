import { VERIFICATION_STATUS } from '../../../shared/config/contract';
import { cn } from '../../../shared/lib/cn';
import type { VerificationStatus } from '../model/types';

const colors: Record<VerificationStatus, string> = {
  0: 'bg-red-900/50 text-red-300 border-red-700',
  1: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
  2: 'bg-green-900/50 text-green-300 border-green-700',
};

export function StatusBadge({ status }: { status: VerificationStatus }) {
  return (
    <span className={cn('px-3 py-1 rounded-full text-sm font-medium border', colors[status])}>
      {VERIFICATION_STATUS[status]}
    </span>
  );
}
