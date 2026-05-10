import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useReadContract } from 'wagmi';
import { keccak256, encodePacked } from 'viem';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../../shared/config/contract';
import { Input } from '../../../shared/ui/Input';
import { Button } from '../../../shared/ui/Button';

export function SearchForm() {
  const [vin, setVin] = useState('');
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();

  const vinHash = vin.trim() ? keccak256(encodePacked(['string'], [vin.trim()])) : undefined;

  const { isFetching, refetch } = useReadContract({
    address: CHAINVIN_ADDRESS,
    abi: CHAINVIN_ABI,
    functionName: 'getTokenIdByVinHash',
    args: vinHash ? [vinHash] : undefined,
    query: { enabled: false },
  });

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!vin.trim()) return;
    setNotFound(false);
    const result = await refetch();
    if (result.data && (result.data as bigint) > 0n) {
      navigate(`/vehicle/${result.data}`);
    } else {
      setNotFound(true);
    }
  }

  return (
    <form onSubmit={handleSearch} className="space-y-3">
      <div className="flex gap-3">
        <Input
          placeholder="Enter VIN (e.g. WVWZZZ1JZXW000001)"
          value={vin}
          onChange={(e) => {
            setVin(e.target.value);
            setNotFound(false);
          }}
          className="flex-1"
        />
        <Button type="submit" loading={isFetching}>
          Search
        </Button>
      </div>
      {notFound && (
        <p className="text-red-400 text-sm">
          Vehicle not found. Make sure the VIN is correct or{' '}
          <a href="/register" className="text-blue-400 hover:underline">
            register it
          </a>
          .
        </p>
      )}
    </form>
  );
}
