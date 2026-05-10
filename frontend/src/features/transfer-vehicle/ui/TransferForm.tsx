import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import type { Address } from 'viem';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../../shared/config/contract';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';

export function TransferForm({ tokenId }: { tokenId: bigint }) {
  const [to, setTo] = useState('');

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    writeContract({
      address: CHAINVIN_ADDRESS,
      abi: CHAINVIN_ABI,
      functionName: 'transferVehicle',
      args: [to as Address, tokenId],
    });
  }

  if (isSuccess) {
    return <p className="text-green-400 text-sm">✓ Vehicle transferred successfully!</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Buyer wallet address"
        placeholder="0x..."
        value={to}
        onChange={(e) => setTo(e.target.value)}
        required
      />
      <Button type="submit" variant="danger" loading={isPending || isConfirming} className="w-full">
        {isPending ? 'Confirm in MetaMask...' : isConfirming ? 'Transferring...' : 'Transfer Vehicle'}
      </Button>
      {error && (
        <p className="text-red-400 text-sm break-words">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </p>
      )}
    </form>
  );
}
