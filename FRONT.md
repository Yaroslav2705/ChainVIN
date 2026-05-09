# ChainVIN Frontend Integration Guide

## Project

ChainVIN is an NFT-based decentralized vehicle passport dApp.

The smart contract is already deployed and verified on Ethereum Sepolia.

---

## Network

Use Ethereum Sepolia.

```text
Network: Ethereum Sepolia
Chain ID: 11155111
Currency: Sepolia ETH
Explorer: https://sepolia.etherscan.io
```

---

## Contract Address

```ts
export const CHAINVIN_ADDRESS =
  "0xbca867f101e3be534414b45f33bbf0588329863f";
```

---

## RPC URL

Use Sepolia RPC.

For local frontend `.env`:

```env
VITE_SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/0pq_N_wJ09eP0kvE-kZWd
VITE_CHAINVIN_ADDRESS=0xbca867f101e3be534414b45f33bbf0588329863f
```

Do not put private keys in frontend.

Frontend does not need `PRIVATE_KEY`.

---

## Contract ABI

Create:

```text
src/abi/ChainVIN.json
```

Paste the full ABI from Etherscan.

Etherscan link:

```text
https://sepolia.etherscan.io/address/0xbca867f101e3be534414b45f33bbf0588329863f#code
```

The frontend needs only:

- contract address
- ABI
- Sepolia network
- wallet provider / RPC

It does not need the Solidity source code.

---

## Recommended Frontend Stack

Recommended:

```bash
npm install wagmi viem @tanstack/react-query
```

Optional UI:

```bash
npm install tailwindcss
```

---

## Core Contract Idea

Each vehicle is represented as an ERC721 NFT.

```text
tokenId = vehicle passport ID
ownerOf(tokenId) = current vehicle owner
```

Vehicle history is attached to `tokenId`.

---

## Enums

### RecordType

The frontend should map numbers to labels:

```ts
export const RECORD_TYPES = {
  0: "Maintenance",
  1: "Inspection",
  2: "Accident",
  3: "Mileage Update",
  4: "Ownership Transfer",
} as const;
```

Contract enum:

```solidity
enum RecordType {
    Maintenance,
    Inspection,
    Accident,
    MileageUpdate,
    OwnershipTransfer
}
```

When calling `addServiceRecord`, pass the enum as number:

```ts
0 // Maintenance
1 // Inspection
2 // Accident
3 // MileageUpdate
4 // OwnershipTransfer
```

### VerificationStatus

```ts
export const VERIFICATION_STATUS = {
  0: "Unverified",
  1: "Partial",
  2: "Verified",
} as const;
```

Contract enum:

```solidity
enum VerificationStatus {
    Unverified,
    Partial,
    Verified
}
```

UI colors:

```text
0 Unverified = red
1 Partial = yellow/orange
2 Verified = green
```

---

## Vehicle Struct

`getVehicle(tokenId)` returns:

```ts
type Vehicle = {
  tokenId: bigint;
  vinHash: `0x${string}`;
  brand: string;
  model: string;
  year: number;
  createdAt: bigint;
  lastMileage: bigint;
  exists: boolean;
};
```

---

## ServiceRecord Struct

`getVehicleRecords(tokenId)` returns:

```ts
type ServiceRecord = {
  tokenId: bigint;
  recordType: number;
  mileage: bigint;
  description: string;
  ipfsHash: string;
  actor: `0x${string}`;
  timestamp: bigint;
  isSuspicious: boolean;
};
```

`actor` means:

```text
For service records: verified service center address
For ownership transfer records: previous owner address
```

---

## Important Contract Functions

### registerVehicle

Registers a new vehicle and mints an NFT to the connected wallet.

```solidity
function registerVehicle(
    bytes32 vinHash,
    string calldata brand,
    string calldata model,
    uint16 year
) external returns (uint256)
```

Frontend input:

```ts
vin: string
brand: string
model: string
year: number
```

Before calling contract, hash the VIN:

```ts
import { keccak256, encodePacked } from "viem";

const vinHash = keccak256(
  encodePacked(["string"], [vin])
);
```

Call:

```ts
writeContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "registerVehicle",
  args: [vinHash, brand, model, year],
});
```

Expected result:

```text
NFT is minted
tokenId is created
vehicle status = Unverified
```

---

### getTokenIdByVinHash

Find vehicle tokenId by VIN hash.

```solidity
function getTokenIdByVinHash(bytes32 vinHash)
    external
    view
    returns (uint256)
```

Frontend:

```ts
const vinHash = keccak256(
  encodePacked(["string"], [vin])
);

const tokenId = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "getTokenIdByVinHash",
  args: [vinHash],
});
```

If result is `0n`, vehicle does not exist.

---

### getVehicle

Reads vehicle data.

```solidity
function getVehicle(uint256 tokenId)
    external
    view
    returns (Vehicle memory)
```

Frontend:

```ts
const vehicle = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "getVehicle",
  args: [tokenId],
});
```

---

### ownerOf

Reads current NFT owner.

```solidity
function ownerOf(uint256 tokenId)
    external
    view
    returns (address)
```

Frontend:

```ts
const owner = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "ownerOf",
  args: [tokenId],
});
```

---

### getVehicleRecords

Reads full vehicle history.

```solidity
function getVehicleRecords(uint256 tokenId)
    external
    view
    returns (ServiceRecord[] memory)
```

Frontend:

```ts
const records = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "getVehicleRecords",
  args: [tokenId],
});
```

Render records as timeline.

---

### getVerificationStatus

Reads automatic verification status.

```solidity
function getVerificationStatus(uint256 tokenId)
    public
    view
    returns (VerificationStatus)
```

Frontend:

```ts
const status = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "getVerificationStatus",
  args: [tokenId],
});
```

Status mapping:

```ts
0 = Unverified
1 = Partial
2 = Verified
```

---

### hasSuspiciousRecords

Checks if vehicle has any suspicious mileage records.

```solidity
function hasSuspiciousRecords(uint256 tokenId)
    external
    view
    returns (bool)
```

Frontend:

```ts
const hasWarning = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "hasSuspiciousRecords",
  args: [tokenId],
});
```

If true, show warning:

```text
⚠ Suspicious mileage rollback detected
```

---

### addServiceCenter

Admin-only function.

```solidity
function addServiceCenter(address serviceCenter)
    external
    onlyOwner
```

Only contract admin can call this.

Frontend admin panel can include:

```ts
writeContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "addServiceCenter",
  args: [serviceCenterAddress],
});
```

If connected wallet is not admin, transaction reverts.

---

### removeServiceCenter

Admin-only function.

```solidity
function removeServiceCenter(address serviceCenter)
    external
    onlyOwner
```

---

### verifiedServiceCenters

Checks whether an address is verified.

```solidity
mapping(address => bool) public verifiedServiceCenters;
```

Frontend:

```ts
const isVerified = await readContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "verifiedServiceCenters",
  args: [address],
});
```

---

### addServiceRecord

Only verified service centers can call this.

```solidity
function addServiceRecord(
    uint256 tokenId,
    RecordType recordType,
    uint256 mileage,
    string calldata description,
    string calldata ipfsHash
) external
```

Frontend:

```ts
writeContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "addServiceRecord",
  args: [
    tokenId,
    recordType,
    mileage,
    description,
    ipfsHash,
  ],
});
```

Example:

```ts
args: [
  1n,
  0,
  150000n,
  "Oil change and inspection",
  "ipfs://example-hash",
]
```

Rules:

```text
Caller must be verified service center.
Mileage lower than previous mileage does not revert.
It saves the record but marks it as suspicious.
```

---

### transferVehicle

Transfers vehicle NFT and creates ownership transfer history record.

```solidity
function transferVehicle(address to, uint256 tokenId)
    external
```

Frontend:

```ts
writeContract({
  address: CHAINVIN_ADDRESS,
  abi: CHAINVIN_ABI,
  functionName: "transferVehicle",
  args: [buyerAddress, tokenId],
});
```

Rules:

```text
Only current NFT owner can call this.
Creates an OwnershipTransfer record automatically.
```

Use this function instead of raw `transferFrom`, because `transferVehicle` also stores transfer history.

---

## Recommended Frontend Pages

### 1. Home / Search Page

Features:

- connect wallet
- search vehicle by VIN
- display if vehicle exists
- link to vehicle detail page

Flow:

```text
VIN input
→ hash VIN
→ getTokenIdByVinHash(vinHash)
→ if tokenId != 0, open vehicle page
```

---

### 2. Register Vehicle Page

Inputs:

- VIN
- brand
- model
- year

Action:

```text
registerVehicle(vinHash, brand, model, year)
```

After success:

```text
show tokenId
show NFT owner
show status: Unverified
```

---

### 3. Vehicle Detail Page

Data to show:

- tokenId
- brand
- model
- year
- owner wallet
- last mileage
- verification status
- suspicious warning
- records timeline

Read calls:

```text
getVehicle(tokenId)
ownerOf(tokenId)
getVerificationStatus(tokenId)
hasSuspiciousRecords(tokenId)
getVehicleRecords(tokenId)
```

---

### 4. Service Center Panel

For verified services.

Inputs:

- tokenId
- record type
- mileage
- description
- IPFS hash

Action:

```text
addServiceRecord(tokenId, recordType, mileage, description, ipfsHash)
```

Before showing panel, check:

```text
verifiedServiceCenters(connectedWallet)
```

---

### 5. Admin Panel

For contract owner only.

Actions:

- add service center
- remove service center

Read admin:

```text
owner()
```

If connected wallet equals owner, show admin panel.

---

### 6. Transfer Vehicle Page

Inputs:

- tokenId
- buyer address

Action:

```text
transferVehicle(buyerAddress, tokenId)
```

Only current NFT owner can do it.

---

## Suggested UI States

For write transactions, show:

```text
Pending...
Confirmed
Failed / Reverted
```

For errors, show readable messages:

```text
Not verified service center
Vehicle already registered
Not vehicle owner
Vehicle does not exist
```

---

## Important Frontend Notes

### BigInt

Most numeric blockchain values are returned as `bigint`.

Convert for display:

```ts
Number(vehicle.year)
Number(vehicle.lastMileage)
Number(record.mileage)
```

For timestamps:

```ts
const date = new Date(Number(record.timestamp) * 1000);
```

---

### VIN Privacy

Do not send raw VIN to the contract.

Hash VIN in frontend:

```ts
const vinHash = keccak256(
  encodePacked(["string"], [vin])
);
```

Only `vinHash` is stored on-chain.

---

### IPFS

Current contract only stores `ipfsHash`.

Frontend can initially allow manual input:

```text
ipfs://...
```

Later, real file upload can be added with:

- Pinata
- Web3.Storage
- NFT.Storage
- Lighthouse

---

## Demo Flow For Presentation

Recommended live demo:

```text
1. Connect admin wallet
2. Add service center
3. Connect owner wallet
4. Register vehicle
5. Show status: Unverified
6. Connect service center wallet
7. Add first service record
8. Show status: Partial
9. Add suspicious lower mileage record
10. Show warning flag
11. Add more records
12. Show status: Verified
13. Transfer vehicle NFT to buyer
14. Buyer searches VIN and sees full history
```

---

## What Not To Do

Do not use:

```text
PRIVATE_KEY
```

in frontend.

Do not call raw ERC721 `transferFrom` for normal vehicle sale UI.

Use:

```text
transferVehicle()
```

because it also creates a history record.

---

## Minimal Data Needed For Frontend

```text
Contract address
ABI
Sepolia chain config
RPC URL
```

No Solidity source code is required for frontend integration.
