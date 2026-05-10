import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import type { Address } from 'viem';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../../shared/config/contract';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';

export function AdminForm() {
  const [address, setAddress] = useState('');

  const isValidAddress = address.startsWith('0x') && address.length === 42;

  const { data: isVerified, refetch: refetchStatus } = useReadContract({
    address: CHAINVIN_ADDRESS,
    abi: CHAINVIN_ABI,
    functionName: 'verifiedServiceCenters',
    args: isValidAddress ? [address as Address] : undefined,
    query: { enabled: isValidAddress },
  });

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (isSuccess) refetchStatus();

  function call(fn: 'addServiceCenter' | 'removeServiceCenter') {
    writeContract({
      address: CHAINVIN_ADDRESS,
      abi: CHAINVIN_ABI,
      functionName: fn,
      args: [address as Address],
    });
  }

  return (
    <div className="space-y-4">
      <Input
        label="Service Center Address"
        placeholder="0x..."
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      {isValidAddress && (
        <p className="text-sm">
          Status:{' '}
          {isVerified ? (
            <span className="text-green-400 font-medium">Verified ✓</span>
          ) : (
            <span className="text-red-400 font-medium">Not verified</span>
          )}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          onClick={() => call('addServiceCenter')}
          loading={isPending || isConfirming}
          disabled={!isValidAddress}
          className="flex-1"
        >
          Add
        </Button>
        <Button
          variant="danger"
          onClick={() => call('removeServiceCenter')}
          loading={isPending || isConfirming}
          disabled={!isValidAddress}
          className="flex-1"
        >
          Remove
        </Button>
      </div>

      {isSuccess && <p className="text-green-400 text-sm">✓ Done!</p>}
      {error && (
        <p className="text-red-400 text-sm break-words">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </p>
      )}
    </div>
  );
}
