import { useConnection, useReadContract } from 'wagmi';
import { AdminForm } from '../../features/manage-service-centers/ui/AdminForm';
import { Card } from '../../shared/ui/Card';
import { CHAINVIN_ADDRESS, CHAINVIN_ABI } from '../../shared/config/contract';

export function AdminPanelPage() {
  const { address, isConnected } = useConnection();

  const { data: owner, isLoading } = useReadContract({
    address: CHAINVIN_ADDRESS,
    abi: CHAINVIN_ABI,
    functionName: 'owner',
    query: { enabled: !!address },
  });

  const isOwner =
    address && owner && address.toLowerCase() === (owner as string).toLowerCase();

  if (!isConnected) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>
        <Card>
          <p className="text-gray-400 text-center py-4">Connect your wallet to continue.</p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>
        <Card>
          <p className="text-gray-400 text-center py-4">Checking access...</p>
        </Card>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>
        <Card>
          <p className="text-red-400 text-center py-4">
            This page is restricted to the contract owner.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Admin Panel</h1>
      <Card>
        <h2 className="text-lg font-semibold text-white mb-4">Manage Service Centers</h2>
        <AdminForm />
      </Card>
    </div>
  );
}
