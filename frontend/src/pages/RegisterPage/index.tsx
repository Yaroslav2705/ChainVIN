import { useConnection } from 'wagmi';
import { RegisterForm } from '../../features/register-vehicle/ui/RegisterForm';
import { Card } from '../../shared/ui/Card';

export function RegisterPage() {
  const { isConnected } = useConnection();

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Register Vehicle</h1>
      <Card>
        {isConnected ? (
          <RegisterForm />
        ) : (
          <p className="text-gray-400 text-center py-4">
            Connect your wallet to register a vehicle.
          </p>
        )}
      </Card>
    </div>
  );
}
