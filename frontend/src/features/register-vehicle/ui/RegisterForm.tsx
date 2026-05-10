import { useState } from 'react';
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { keccak256, encodePacked } from 'viem';
import { useNavigate } from 'react-router';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../../shared/config/contract';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';

export function RegisterForm() {
  const [form, setForm] = useState({ vin: '', brand: '', model: '', year: '' });
  const navigate = useNavigate();

  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const vinHash = keccak256(encodePacked(['string'], [form.vin.trim()]));
    writeContract({
      address: CHAINVIN_ADDRESS,
      abi: CHAINVIN_ABI,
      functionName: 'registerVehicle',
      args: [vinHash, form.brand, form.model, Number(form.year)],
    });
  }

  if (isSuccess) {
    return (
      <div className="text-center space-y-4">
        <div className="text-green-400 text-4xl">✓</div>
        <p className="text-green-400 font-medium">Vehicle registered successfully!</p>
        <button
          onClick={() => navigate('/')}
          className="text-blue-400 hover:underline text-sm"
        >
          Search your vehicle by VIN →
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="VIN"
        placeholder="WVWZZZ1JZXW000001"
        value={form.vin}
        onChange={set('vin')}
        required
      />
      <Input
        label="Brand"
        placeholder="BMW"
        value={form.brand}
        onChange={set('brand')}
        required
      />
      <Input
        label="Model"
        placeholder="M4"
        value={form.model}
        onChange={set('model')}
        required
      />
      <Input
        label="Year"
        type="number"
        placeholder="2020"
        min="1886"
        max="2026"
        value={form.year}
        onChange={set('year')}
        required
      />

      <Button
        type="submit"
        loading={isPending || isConfirming}
        className="w-full"
      >
        {isPending ? 'Confirm in MetaMask...' : isConfirming ? 'Registering on-chain...' : 'Register Vehicle'}
      </Button>

      {error && (
        <p className="text-red-400 text-sm break-words">
          {(error as { shortMessage?: string }).shortMessage ?? error.message}
        </p>
      )}
    </form>
  );
}
