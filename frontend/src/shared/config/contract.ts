import type { Address } from 'viem';
import abi from '../abi/ChainVIN.json';

export const CHAINVIN_ADDRESS: Address =
  (import.meta.env.VITE_CHAINVIN_ADDRESS as Address) ??
  '0xbca867f101e3be534414b45f33bbf0588329863f';

export const CHAINVIN_ABI = abi;

export const RECORD_TYPES = {
  0: 'Maintenance',
  1: 'Inspection',
  2: 'Accident',
  3: 'Mileage Update',
  4: 'Ownership Transfer',
} as const;

export const VERIFICATION_STATUS = {
  0: 'Unverified',
  1: 'Partial',
  2: 'Verified',
} as const;
