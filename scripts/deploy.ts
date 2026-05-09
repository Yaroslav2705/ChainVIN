import { network } from "hardhat";

async function main() {
  const connection = await network.connect({
    network: "sepolia",
    chainType: "l1",
  });

  const chainVIN = await connection.viem.deployContract("ChainVIN");

  console.log("ChainVIN deployed to:", chainVIN.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
