export type ServiceRecord = {
  tokenId: bigint;
  recordType: number;
  mileage: bigint;
  description: string;
  ipfsHash: string;
  actor: `0x${string}`;
  timestamp: bigint;
  isSuspicious: boolean;
};
