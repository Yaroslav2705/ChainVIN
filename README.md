````md
# ChainVIN

## NFT-Based Decentralized Vehicle Passport

ChainVIN is a decentralized application for creating immutable vehicle history records on blockchain.

The project is built as a university blockchain assignment for the **Digital Currencies and Blockchain** course. Its main goal is to demonstrate how smart contracts can be used to reduce fraud in the used vehicle market by storing ownership, service records, mileage history, accident events, and verification status in a transparent and tamper-resistant way.

---

## Live Demo

Public frontend:

```text
https://chain-vin.vercel.app/
````

The frontend is deployed on Vercel and connects to the ChainVIN smart contract deployed on Ethereum Sepolia.

---

## Project Idea

The used car market often suffers from trust problems:

* mileage rollback fraud
* hidden accidents
* fake service history
* manipulated ownership records
* missing or deleted vehicle documentation

ChainVIN solves this by creating a blockchain-based vehicle passport.

Each registered vehicle is represented by an ERC721 NFT. The NFT represents ownership of the vehicle passport, while service records and vehicle events are permanently stored in the smart contract.

The goal is not to replace physical vehicle inspection, but to make manipulation of historical records much harder.

---

## Core Concept

### Vehicle Owner

A vehicle owner can register a vehicle by entering:

* VIN hash
* brand
* model
* year

After registration, the contract mints an NFT to the owner's wallet.

At this point, the vehicle status is:

```text
Unverified
```

This means that the initial data was entered by the owner and should not be fully trusted yet.

---

### Admin / Contract Owner

The admin is the account that deployed the smart contract and owns it through OpenZeppelin `Ownable`.

The admin can:

* add verified service centers
* remove verified service centers
* manage who is allowed to submit trusted vehicle records

Service centers cannot verify themselves. They must be approved by the admin.

---

### Verified Service Center

A service center cannot register itself.

The process is:

```text
Service center provides its public wallet address
Admin verifies the service center on-chain
Service center can now add vehicle records
```

Only verified service centers can add trusted service records.

A verified service center can submit:

* maintenance records
* inspection records
* accident records
* mileage updates

---

### Buyer

A buyer can check the vehicle history without owning the vehicle.

The buyer can inspect:

* vehicle data
* NFT owner
* service records
* mileage history
* accident records
* suspicious mileage flags
* verification status

This allows the buyer to make a more informed decision before purchasing a used car.

---

## Vehicle Verification Status

The contract uses three verification states:

```solidity
enum VerificationStatus {
    Unverified,
    Partial,
    Verified
}
```

### Unverified

```text
No verified service records exist.
Only the owner registered the vehicle.
Initial data may be unreliable.
```

### Partial

```text
At least one verified service record exists.
The vehicle has started building trusted history.
```

### Verified

```text
At least three verified service records exist.
The vehicle has a more regular and trustworthy history.
```

The status is calculated automatically from the number of service records.

---

## Mileage Fraud Detection

The contract includes automatic mileage rollback detection.

Example:

```text
Previous mileage: 150,000 km
New mileage:       80,000 km
```

The new record is still stored, but it is marked as suspicious:

```text
isSuspicious = true
```

This allows buyers to see that something unusual happened instead of silently rejecting or hiding the record.

---

## Smart Contract Features

The main contract is:

```text
contracts/ChainVIN.sol
```

It implements:

* ERC721 vehicle passport NFT
* vehicle registration
* verified service centers
* service record creation
* ownership transfer
* automatic ownership transfer record
* mileage rollback detection
* verification status calculation
* VIN hash lookup
* suspicious record detection
* admin-only service center management

---

## Frontend Features

The project includes a React + TypeScript frontend.

The frontend allows users to:

* connect MetaMask wallet
* check that the wallet is connected to Ethereum Sepolia
* register a new vehicle
* search a vehicle by VIN
* view vehicle details and history
* view verification status
* add service records as a verified service center
* add or remove service centers as the contract owner
* transfer a vehicle passport NFT to another wallet
* see transaction states and error messages

The frontend does not require or store private keys. All transactions are signed by the user through MetaMask.

---

## Architecture Overview

```text
User Browser
    |
    | MetaMask wallet connection
    v
React + TypeScript Frontend
    |
    | wagmi / viem contract calls
    v
ChainVIN Smart Contract on Sepolia
    |
    | stores vehicle passports and service records
    v
Ethereum Sepolia Blockchain
```

### Smart Contract Layer

The Solidity contract contains the core business logic:

* vehicle registration
* NFT minting
* service center verification
* service record storage
* mileage rollback detection
* ownership transfer tracking

### Frontend Layer

The frontend provides a user interface for interacting with the deployed contract.

It uses:

* React
* TypeScript
* Vite
* wagmi
* viem
* MetaMask
* Vercel deployment

### Blockchain Interaction

The frontend uses the deployed contract address and ABI to interact with the smart contract.

Read operations are performed directly through the provider.

Write operations require MetaMask confirmation and are sent as real Sepolia transactions.

---

## Main Smart Contract Entities

### Vehicle

```solidity
struct Vehicle {
    uint256 tokenId;
    bytes32 vinHash;
    string brand;
    string model;
    uint16 year;
    uint256 createdAt;
    uint256 lastMileage;
    bool exists;
}
```

### ServiceRecord

```solidity
struct ServiceRecord {
    uint256 tokenId;
    RecordType recordType;
    uint256 mileage;
    string description;
    string ipfsHash;
    address actor;
    uint256 timestamp;
    bool isSuspicious;
}
```

The `actor` field stores the address that created the record.

For normal service records, this is a verified service center.

For ownership transfer records, this is the previous owner who transferred the vehicle NFT.

---

## Record Types

```solidity
enum RecordType {
    Maintenance,
    Inspection,
    Accident,
    MileageUpdate,
    OwnershipTransfer
}
```

---

## Main User Flow

### 1. Service Center Verification

```text
Service center wants to join the system
Service center provides its public wallet address to the admin
Admin connects MetaMask to the frontend
Admin calls addServiceCenter(address)
Service center becomes verified
```

### 2. Vehicle Registration

```text
Owner connects wallet
Owner enters VIN, brand, model, and year
Frontend sends transaction to the contract
Smart contract mints an ERC721 NFT
Vehicle status is Unverified
```

### 3. First Service Visit

```text
Owner visits verified service center
Service center connects wallet
Service center adds mileage and vehicle condition
Vehicle status changes to Partial
```

### 4. Regular Service History

```text
Service centers continue adding records
After enough verified records, status becomes Verified
```

### 5. Vehicle Event

```text
Accident, inspection, mileage update, or maintenance happens
Verified service center adds a record
Record is permanently stored on-chain
```

### 6. Vehicle Sale

```text
Owner transfers vehicle NFT to buyer
Ownership transfer is recorded automatically
Full history stays connected to the vehicle tokenId
```

### 7. Buyer Inspection

```text
Buyer searches vehicle by VIN
Buyer sees history, status, mileage flags, and records
Buyer makes a more informed purchase decision
```

---

## Why Blockchain?

A centralized database can be changed, manipulated, or deleted by its owner.

ChainVIN uses blockchain because vehicle history benefits from:

* immutability
* transparent ownership
* tamper-resistant records
* public verification
* decentralized trust
* permanent audit trail

Blockchain does not make real-world information automatically true, but it makes already submitted records hard to manipulate or erase.

---

## Important Limitations

### 1. Initial Data Is Not Fully Trusted

The owner enters the initial vehicle data during registration.

The owner could enter incorrect information.

That is why the initial status is `Unverified`.

Buyers should trust service center records more than owner-provided initial data.

---

### 2. Events Outside Service Centers Are Invisible

If a vehicle is damaged and repaired privately without a verified service center, the blockchain cannot know this.

The system records only events that are submitted on-chain.

---

### 3. Service Centers Can Still Lie

A verified service center could theoretically submit false information.

The system trusts verified service centers.

If a service center becomes dishonest, the admin can remove it, but already submitted records remain permanently stored.

---

### 4. Blockchain Does Not Know the Physical World

The smart contract cannot directly verify real mileage, real accidents, or physical vehicle condition.

A human service center employee still acts as the bridge between the physical world and blockchain.

---

### 5. Payment Is Outside the System

ChainVIN is not a marketplace.

The NFT transfer records ownership transfer of the vehicle passport, but payment between buyer and seller happens outside the system.

---

### 6. IPFS Upload Is Not Implemented Yet

The smart contract supports storing an `ipfsHash` for service records.

However, the current MVP does not include automatic file upload to IPFS from the frontend.

---

## Technology Stack

### Smart Contracts

* Solidity `0.8.28`
* OpenZeppelin ERC721
* OpenZeppelin Ownable
* Hardhat 3
* viem

### Frontend

* React
* TypeScript
* Vite
* wagmi
* viem
* MetaMask
* Vercel

### Testing

* Hardhat 3 native `node:test`
* viem integration tests
* Solidity fuzz tests
* Foundry-compatible Solidity tests

### Network

* Ethereum Sepolia testnet

---

## Deployment

### Current Contract Address

```text
0xbca867f101e3be534414b45f33bbf0588329863f
```

### Network

```text
Ethereum Sepolia
```

### Chain ID

```text
11155111
```

### Explorer

```text
https://sepolia.etherscan.io/address/0xbca867f101e3be534414b45f33bbf0588329863f
```

The contract is deployed on a public EVM-compatible testnet.

---

## Public Frontend Deployment

The frontend is hosted on Vercel:

```text
https://chain-vin.vercel.app/
```

This deployment allows users to connect MetaMask and interact with the deployed Sepolia contract through a web interface.

---

## Project Structure

```text
chainvin/
  contracts/
    ChainVIN.sol

  frontend/
    src/
      app/
      entities/
      features/
      pages/
      shared/
    public/
    package.json
    vite.config.ts
    README.md
    .env.example

  test/
    ChainVIN.ts
    ChainVINFuzz.t.sol

  scripts/
    deploy.mjs
    deploy.ts

  ChainVIN_flat.sol
  FRONT.md
  hardhat.config.ts
  package.json
  package-lock.json
  tsconfig.json
  README.md
  .env.example
```

---

## Setup Instructions

### 1. Install Smart Contract Dependencies

From the project root:

```bash
npm install
```

### 2. Create Environment File

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Add your local values:

```env
PRIVATE_KEY=
SEPOLIA_RPC_URL=
ETHERSCAN_API_KEY=
```

Do not commit `.env`.

Use `.env.example` for public repository configuration.

The private key is used only for local deployment or scripts. It is not used by the frontend.

---

## Compile Contracts

```bash
npx hardhat compile
```

---

## Run Tests

```bash
npx hardhat test
```

Current result:

```text
13 passing
4 Solidity fuzz tests
9 nodejs integration tests
```

---

## Run Gas Statistics

```bash
npx hardhat test --gas-stats
```

---

## Deploy Contract

The project uses a custom viem deployment script:

```bash
node scripts/deploy.mjs
```

After deployment, the script prints the deployed contract address.

---

## Run Frontend Locally

From the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

For production build:

```bash
npm run build
```

The frontend uses public configuration values such as contract address and chain ID.

A private key is never needed in the frontend.

---

## Frontend Configuration

The frontend can use `.env` values based on `frontend/.env.example`.

Example:

```env
VITE_CHAINVIN_ADDRESS=0xbca867f101e3be534414b45f33bbf0588329863f
VITE_CHAIN_ID=11155111
```

Only public values should be placed in frontend environment variables.

Never put a private key or seed phrase into the frontend.

---

## Testing

The project includes both normal unit tests and fuzz tests.

### Node.js / viem Tests

File:

```text
test/ChainVIN.ts
```

Covered scenarios:

* vehicle registration
* NFT minting
* service center verification
* service record creation
* mileage rollback detection
* automatic verification status
* vehicle ownership transfer
* duplicate VIN rejection
* unauthorized service record rejection
* unauthorized ownership transfer rejection

### Solidity Fuzz Tests

File:

```text
test/ChainVINFuzz.t.sol
```

Fuzz-tested properties:

* vehicle registration with random valid input
* mileage rollback always creates suspicious flag
* only owner can transfer vehicle
* unverified addresses cannot add service records

Current test result:

```text
13 passing
```

---

## Advanced Testing

The project includes Solidity fuzz tests.

Example result:

```text
Running Solidity tests

test/ChainVINFuzz.t.sol:ChainVINFuzzTest
  ✔ testFuzz_UnverifiedServiceCannotAddRecord(address) (runs: 256)
  ✔ testFuzz_RegisterVehicle(bytes32,string,string,uint16) (runs: 256)
  ✔ testFuzz_OnlyOwnerCanTransferVehicle(address) (runs: 256)
  ✔ testFuzz_MileageNeverDecreasesWithoutSuspiciousFlag(uint256,uint256) (runs: 256)

Running node:test tests

ChainVIN
  ✔ registers vehicle and mints NFT
  ✔ verifies service center
  ✔ adds service record
  ✔ detects suspicious mileage rollback
  ✔ changes verification status automatically
  ✔ transfers vehicle NFT ownership
  ✔ rejects service record from unverified user
  ✔ rejects duplicate VIN registration
  ✔ rejects vehicle transfer from non-owner

13 passing
```

---

## Gas Optimization Report

Gas usage was measured with:

```bash
npx hardhat test --gas-stats
```

### Gas Results

| Function              | Average Gas |
| --------------------- | ----------: |
| registerVehicle       |     279,488 |
| addServiceCenter      |      48,075 |
| addServiceRecord      |     203,793 |
| transferVehicle       |     202,955 |
| getVerificationStatus |      30,310 |
| hasSuspiciousRecords  |      31,412 |

Deployment gas:

```text
4,060,611 gas
```

Bytecode size:

```text
18,198 bytes
```

---

## Before vs After Optimization

### Before

A naive implementation could store VIN values and record types as raw strings:

```solidity
string vin;
string recordType;
string verificationStatus;
```

This approach is easier to read but more expensive on-chain because dynamic strings are costly to store and compare.

It could also search vehicles by iterating through an array, which would become more expensive as the system grows.

---

### After

The final implementation uses:

```solidity
bytes32 vinHash;
```

instead of storing raw VIN strings.

It also uses enums:

```solidity
enum RecordType {
    Maintenance,
    Inspection,
    Accident,
    MileageUpdate,
    OwnershipTransfer
}

enum VerificationStatus {
    Unverified,
    Partial,
    Verified
}
```

Vehicle lookup by VIN uses:

```solidity
mapping(bytes32 => uint256) private tokenIdByVinHash;
```

This allows direct lookup instead of expensive iteration.

Large documents are not stored directly on-chain. The contract stores only:

```solidity
string ipfsHash;
```

The actual files can be stored off-chain using IPFS or another storage system.

---

## Optimizations Used

### 1. VIN Hash Instead of Raw VIN

The contract stores `bytes32 vinHash` instead of raw VIN text.

Benefits:

* cheaper storage
* better privacy
* fixed-size value
* easier lookup

---

### 2. Enums Instead of Strings

Record and verification types are represented as enums.

Benefits:

* cheaper storage
* cheaper comparisons
* fewer invalid values

---

### 3. Mapping-Based VIN Lookup

The contract uses:

```solidity
mapping(bytes32 => uint256) private tokenIdByVinHash;
```

Benefits:

* constant-time lookup
* avoids array iteration
* better scalability

---

### 4. Off-Chain Document Storage

The contract stores only IPFS hashes instead of full documents.

Benefits:

* avoids expensive on-chain file storage
* keeps blockchain data compact
* still allows integrity verification

---

### 5. Computed Verification Status

The verification status is calculated from service records instead of being stored as a separate mutable variable.

Benefits:

* avoids inconsistent status values
* prevents manual manipulation
* reduces extra storage writes

Trade-off:

* reading status becomes more expensive as record count grows

Possible production improvement:

* store a separate `serviceRecordCount` counter per vehicle

---

## Security Considerations

The contract includes:

* admin-only service center verification
* only verified service centers can add service records
* only NFT owner can transfer vehicle through `transferVehicle`
* duplicate VIN hash protection
* invalid vehicle protection
* mileage rollback flagging
* immutable service history

---

## Bonus Features

The project includes features that go beyond the basic requirements:

### 1. Hosted Public Frontend

The frontend is deployed publicly on Vercel:

```text
https://chain-vin.vercel.app/
```

### 2. Advanced Testing

The project includes Solidity fuzz tests for important security and correctness properties.

### 3. Gas Optimization Report

The README contains measured gas usage and explains optimization decisions.

---

## Known Limitations

* The system cannot verify real-world vehicle data by itself.
* A trusted service center can still submit false information.
* Owner-provided initial data is not trusted.
* Events not submitted by service centers are invisible.
* Payment for car sale is outside the system.
* IPFS upload is planned but not implemented in the current MVP.
* The current version is focused on the vehicle passport workflow, not on a full vehicle marketplace.
* The verification model is admin-based, not DAO-based.

---

## Future Improvements

Possible future extensions:

* IPFS upload for service documents directly from the frontend
* service center reputation system
* dispute system for incorrect records
* insurance company integration
* vehicle marketplace module
* EV battery passport
* DAO-based service center verification
* QR code for vehicle passport lookup
* role-based frontend dashboards
* better indexing through a subgraph or backend indexer

---

## AI Usage

Generative AI tools were used during development for:

* brainstorming project idea
* designing architecture
* improving README structure
* reviewing smart contract logic
* generating test ideas
* explaining gas optimization decisions
* preparing project presentation content
* improving frontend structure and user flow descriptions

All generated code and design decisions were reviewed, modified, and tested by the project authors.

---

## What We Learned

During this project we learned:

* how to design a practical blockchain use-case
* how ERC721 can represent real-world asset ownership
* how to use Hardhat 3
* how to write Solidity smart contracts
* how to write viem-based integration tests
* how to write Solidity fuzz tests
* how to deploy contracts to Sepolia
* how to connect a frontend to a deployed contract
* how to use MetaMask for wallet-based transactions
* how to reason about gas optimization
* how to document smart contract limitations honestly

---

## Conclusion

ChainVIN demonstrates how blockchain can be used outside of simple token or DeFi applications.

The project creates an NFT-based decentralized vehicle passport where ownership, service records, mileage history, and suspicious events are stored transparently and permanently.

Although blockchain cannot directly verify the physical condition of a car, it can provide a tamper-resistant history layer that makes fraud harder and gives buyers more trustworthy information.

```
```
