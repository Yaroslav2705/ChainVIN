import { useConnection, useReadContract } from 'wagmi';
import { AddRecordForm } from '../../features/add-service-record/ui/AddRecordForm';
import { Card } from '../../shared/ui/Card';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../shared/config/contract';

export function ServicePanelPage() {
  const { address, isConnected } = useConnection();

  const { data: isVerified, isLoading } = useReadContract({
    address: CHAINVIN_ADDRESS,
    abi: CHAINVIN_ABI,
    functionName: 'verifiedServiceCenters',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  if (!isConnected) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Service Panel</h1>
        <Card>
          <p className="text-gray-400 text-center py-4">Connect your wallet to continue.</p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Service Panel</h1>
        <Card>
          <p className="text-gray-400 text-center py-4">Checking access...</p>
        </Card>
      </div>
    );
  }

  if (!isVerified) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Service Panel</h1>
        <Card>
          <p className="text-red-400 text-center py-4">
            Your address is not a verified service center.
            <br />
            <span className="text-gray-400 text-sm">Contact the contract admin to get verified.</span>
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-white">Service Panel</h1>
        <span className="text-green-400 text-sm bg-green-900/30 border border-green-700 px-2 py-0.5 rounded-full">
          Verified ✓
        </span>
      </div>
      <Card>
        <AddRecordForm />
      </Card>
    </div>
  );
}
