import { useParams } from 'react-router';
import { useReadContracts, useConnection } from 'wagmi';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../shared/config/contract';
import { VehicleCard } from '../../entities/vehicle/ui/VehicleCard';
import { RecordTimeline } from '../../entities/service-record/ui/RecordTimeline';
import { TransferForm } from '../../features/transfer-vehicle/ui/TransferForm';
import { Card } from '../../shared/ui/Card';
import type { Vehicle } from '../../entities/vehicle/model/types';
import type { ServiceRecord } from '../../entities/service-record/model/types';

export function VehiclePage() {
  const { tokenId } = useParams<{ tokenId: string }>();
  const { address } = useConnection();
  const tokenIdBig = BigInt(tokenId ?? '0');

  const { data, isLoading, error } = useReadContracts({
    contracts: [
      { address: CHAINVIN_ADDRESS, abi: CHAINVIN_ABI, functionName: 'getVehicle', args: [tokenIdBig] },
      { address: CHAINVIN_ADDRESS, abi: CHAINVIN_ABI, functionName: 'ownerOf', args: [tokenIdBig] },
      { address: CHAINVIN_ADDRESS, abi: CHAINVIN_ABI, functionName: 'getVerificationStatus', args: [tokenIdBig] },
      { address: CHAINVIN_ADDRESS, abi: CHAINVIN_ABI, functionName: 'hasSuspiciousRecords', args: [tokenIdBig] },
      { address: CHAINVIN_ADDRESS, abi: CHAINVIN_ABI, functionName: 'getVehicleRecords', args: [tokenIdBig] },
    ],
  });

  if (isLoading) {
    return <div className="text-center text-gray-400 pt-16 text-lg">Loading vehicle data...</div>;
  }

  if (error || !data) {
    return <div className="text-center text-red-400 pt-16">Failed to load vehicle data.</div>;
  }

  const vehicle = data[0].result as Vehicle | undefined;
  const owner = data[1].result as string | undefined;
  const status = Number(data[2].result ?? 0) as 0 | 1 | 2;
  const hasSuspicious = (data[3].result ?? false) as boolean;
  const records = (data[4].result ?? []) as ServiceRecord[];

  if (!vehicle?.exists) {
    return <div className="text-center text-red-400 pt-16">Vehicle not found.</div>;
  }

  const isOwner = address && owner && address.toLowerCase() === owner.toLowerCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <VehicleCard
        vehicle={vehicle}
        owner={owner ?? ''}
        status={status}
        hasSuspicious={hasSuspicious}
      />

      {isOwner && (
        <Card>
          <h3 className="text-lg font-semibold text-white mb-4">Transfer Vehicle</h3>
          <p className="text-gray-400 text-sm mb-4">
            Transfer the vehicle NFT to a new owner. This also records the ownership change in the vehicle history.
          </p>
          <TransferForm tokenId={tokenIdBig} />
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-white mb-4">
          Service History{' '}
          <span className="text-gray-400 font-normal text-base">({records.length} records)</span>
        </h3>
        <RecordTimeline records={records} />
      </Card>
    </div>
  );
}
