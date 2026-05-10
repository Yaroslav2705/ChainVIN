export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatDate(timestamp: bigint): string {
  return new Date(Number(timestamp) * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatMileage(mileage: bigint): string {
  if (mileage === 0n) return 'Not recorded';
  return `${Number(mileage).toLocaleString()} km`;
}
