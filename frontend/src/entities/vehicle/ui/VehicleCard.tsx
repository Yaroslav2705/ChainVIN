import { Card } from '../../../shared/ui/Card';
import { formatAddress, formatMileage, formatDate } from '../../../shared/lib/format';
import { StatusBadge } from './StatusBadge';
import type { Vehicle, VerificationStatus } from '../model/types';

type Props = {
  vehicle: Vehicle;
  owner: string;
  status: VerificationStatus;
  hasSuspicious: boolean;
};

export function VehicleCard({ vehicle, owner, status, hasSuspicious }: Props) {
  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {vehicle.brand} {vehicle.model}
          </h2>
          <p className="text-gray-400 mt-1">
            {vehicle.year} · Token #{Number(vehicle.tokenId)}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      {hasSuspicious && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 mb-4 text-red-400 text-sm flex items-center gap-2">
          <span>⚠</span>
          <span>Suspicious mileage rollback detected in service history</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 text-sm pt-2 border-t border-gray-700">
        <div>
          <p className="text-gray-400 mb-1">Current Owner</p>
          <p className="text-white font-mono text-xs">{formatAddress(owner)}</p>
        </div>
        <div>
          <p className="text-gray-400 mb-1">Last Mileage</p>
          <p className="text-white">{formatMileage(vehicle.lastMileage)}</p>
        </div>
        <div>
          <p className="text-gray-400 mb-1">Registered</p>
          <p className="text-white">{formatDate(vehicle.createdAt)}</p>
        </div>
        <div>
          <p className="text-gray-400 mb-1">VIN Hash</p>
          <p className="text-white font-mono text-xs">{vehicle.vinHash.slice(0, 10)}...</p>
        </div>
      </div>
    </Card>
  );
}
