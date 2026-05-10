import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI, RECORD_TYPES } from '../../../shared/config/contract';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';

type Props = { defaultTokenId?: string };

export function AddRecordForm({ defaultTokenId = '' }: Props) {
  const [form, setForm] = useState({
    tokenId: defaultTokenId,
    recordType: '0',
    mileage: '',
    description: '',
    ipfsHash: '',
  });

  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    writeContract({
      address: CHAINVIN_ADDRESS,
      abi: CHAINVIN_ABI,
      functionName: 'addServiceRecord',
      args: [
        BigInt(form.tokenId),
        Number(form.recordType),
        BigInt(form.mileage),
        form.description,
        form.ipfsHash,
      ],
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Token ID"
        type="number"
        placeholder="1"
        value={form.tokenId}
        onChange={set('tokenId')}
        required
      />

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-300">Record Type</label>
        <select
          value={form.recordType}
          onChange={set('recordType')}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors"
        >
          {(Object.entries(RECORD_TYPES) as [string, string][])
            .filter(([v]) => Number(v) !== 4)
            .map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
        </select>
      </div>

      <Input
        label="Mileage (km)"
        type="number"
        placeholder="50000"
        min="0"
        value={form.mileage}
        onChange={set('mileage')}
        required
      />
      <Input
        label="Description"
        placeholder="Oil change and filter replacement"
        value={form.description}
        onChange={set('description')}
        required
      />
      <Input
        label="IPFS Hash (optional)"
        placeholder="ipfs://..."
        value={form.ipfsHash}
        onChange={set('ipfsHash')}
      />

      <Button type="submit" loading={isPending || isConfirming} className="w-full">
        {isPending ? 'Confirm in MetaMask...' : isConfirming ? 'Saving record...' : 'Add Service Record'}
      </Button>

      {isSuccess && (
        <div className="text-green-400 text-sm flex items-center justify-between">
          <span>✓ Record added successfully!</span>
          <button type="button" onClick={reset} className="text-gray-400 hover:text-white text-xs">
            Add another
          </button>
        </div>
      )}
      {error && (
        <p className="text-red-400 text-sm break-words">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </p>
      )}
    </form>
  );
}
