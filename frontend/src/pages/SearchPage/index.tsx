import { Card } from '../../shared/ui/Card';
import { SearchForm } from '../../features/search-vehicle/ui/SearchForm';

export function SearchPage() {
  return (
    <div className="max-w-2xl mx-auto pt-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-3">ChainVIN</h1>
        <p className="text-gray-400">
          NFT-based decentralized vehicle passport on Ethereum Sepolia
        </p>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-white mb-4">Search Vehicle by VIN</h2>
        <SearchForm />
      </Card>

      <div className="mt-8 grid grid-cols-3 gap-4 text-center">
        {[
          { icon: '🔒', label: 'Immutable history', desc: 'Records stored on-chain forever' },
          { icon: '⚠', label: 'Fraud detection', desc: 'Mileage rollbacks flagged automatically' },
          { icon: '✓', label: 'Verified services', desc: 'Only approved centers can add records' },
        ].map(({ icon, label, desc }) => (
          <div key={label} className="bg-gray-800/50 rounded-lg p-4">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-white text-sm font-medium">{label}</p>
            <p className="text-gray-400 text-xs mt-1">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
