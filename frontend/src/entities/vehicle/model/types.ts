export type Vehicle = {
  tokenId: bigint;
  vinHash: `0x${string}`;
  brand: string;
  model: string;
  year: number;
  createdAt: bigint;
  lastMileage: bigint;
  exists: boolean;
};

export type VerificationStatus = 0 | 1 | 2;
