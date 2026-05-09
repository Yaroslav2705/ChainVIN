import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createPublicClient, createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";

const privateKeyRaw = process.env.PRIVATE_KEY;
const rpcUrl = process.env.SEPOLIA_RPC_URL;

if (!privateKeyRaw) {
  throw new Error("PRIVATE_KEY is missing in .env");
}

if (!rpcUrl) {
  throw new Error("SEPOLIA_RPC_URL is missing in .env");
}

const privateKey = privateKeyRaw.startsWith("0x")
  ? privateKeyRaw
  : `0x${privateKeyRaw}`;

const account = privateKeyToAccount(privateKey);

const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(rpcUrl),
});

const walletClient = createWalletClient({
  account,
  chain: sepolia,
  transport: http(rpcUrl),
});

const artifactPath = path.resolve(
  "artifacts/contracts/ChainVIN.sol/ChainVIN.json"
);

const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

const hash = await walletClient.deployContract({
  abi: artifact.abi,
  bytecode: artifact.bytecode,
  account,
});

console.log("Deploy transaction:", hash);

const receipt = await publicClient.waitForTransactionReceipt({ hash });

console.log("ChainVIN deployed to:", receipt.contractAddress);
