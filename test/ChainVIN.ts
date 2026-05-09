import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { network } from "hardhat";
import { encodePacked, keccak256 } from "viem";


describe("ChainVIN", async function () {
  const { viem } = await network.connect();

  async function deployFixture() {
    const wallets = await viem.getWalletClients();

    const chainVIN = await viem.deployContract("ChainVIN");

    const contractOwner = await chainVIN.read.owner();

    const admin = wallets.find(
      (wallet) =>
        wallet.account.address.toLowerCase() === contractOwner.toLowerCase()
    );

    if (!admin) {
      throw new Error("Contract owner wallet not found");
    }

    return {
      chainVIN,
      admin,
      owner: wallets[1],
      buyer: wallets[2],
      service: wallets[3],
      randomUser: wallets[4],
    };
  }

  function vinHash(vin: string) {
    return keccak256(encodePacked(["string"], [vin]));
  }

  it("registers vehicle and mints NFT", async function () {
    const { chainVIN, owner } = await deployFixture();

    const hash = vinHash("WVWZZZ1JZXW000001");

    await chainVIN.write.registerVehicle(
      [hash, "BMW", "M4", 2020],
      { account: owner.account }
    );

    const vehicle = await chainVIN.read.getVehicle([1n]);

    assert.equal(vehicle.brand, "BMW");
    assert.equal(vehicle.model, "M4");

    const nftOwner = await chainVIN.read.ownerOf([1n]);

    assert.equal(
      nftOwner.toLowerCase(),
      owner.account.address.toLowerCase()
    );
  });

  it("verifies service center", async function () {
    const { chainVIN, admin, service } = await deployFixture();

    await chainVIN.write.addServiceCenter(
      [service.account.address],
      { account: admin.account }
    );

    const isVerified =
      await chainVIN.read.verifiedServiceCenters([
        service.account.address,
      ]);

    assert.equal(isVerified, true);
  });

  it("adds service record", async function () {
    const {
      chainVIN,
      admin,
      owner,
      service,
    } = await deployFixture();

    const hash = vinHash("VIN123");

    await chainVIN.write.registerVehicle(
      [hash, "Audi", "RS6", 2022],
      { account: owner.account }
    );

    await chainVIN.write.addServiceCenter(
      [service.account.address],
      { account: admin.account }
    );

    await chainVIN.write.addServiceRecord(
      [
        1n,
        0,
        50000n,
        "Oil change",
        "ipfs://record1",
      ],
      { account: service.account }
    );

    const records =
      await chainVIN.read.getVehicleRecords([1n]);

    assert.equal(records.length, 1);
    assert.equal(records[0].mileage, 50000n);
    assert.equal(records[0].isSuspicious, false);
  });

  it("detects suspicious mileage rollback", async function () {
    const {
      chainVIN,
      admin,
      owner,
      service,
    } = await deployFixture();

    const hash = vinHash("VIN999");

    await chainVIN.write.registerVehicle(
      [hash, "Mercedes", "C63", 2021],
      { account: owner.account }
    );

    await chainVIN.write.addServiceCenter(
      [service.account.address],
      { account: admin.account }
    );

    await chainVIN.write.addServiceRecord(
      [
        1n,
        0,
        150000n,
        "Inspection",
        "ipfs://1",
      ],
      { account: service.account }
    );

    await chainVIN.write.addServiceRecord(
      [
        1n,
        1,
        80000n,
        "Fake rollback",
        "ipfs://2",
      ],
      { account: service.account }
    );

    const suspicious =
      await chainVIN.read.hasSuspiciousRecords([1n]);

    assert.equal(suspicious, true);
  });

  it("changes verification status automatically", async function () {
    const {
      chainVIN,
      admin,
      owner,
      service,
    } = await deployFixture();

    const hash = vinHash("VIN777");

    await chainVIN.write.registerVehicle(
      [hash, "Porsche", "911", 2023],
      { account: owner.account }
    );

    let status =
      await chainVIN.read.getVerificationStatus([1n]);

    assert.equal(Number(status), 0);

    await chainVIN.write.addServiceCenter(
      [service.account.address],
      { account: admin.account }
    );

    await chainVIN.write.addServiceRecord(
      [1n, 0, 10000n, "Service1", "ipfs://1"],
      { account: service.account }
    );

    status =
      await chainVIN.read.getVerificationStatus([1n]);

    assert.equal(Number(status), 1);

    await chainVIN.write.addServiceRecord(
      [1n, 0, 20000n, "Service2", "ipfs://2"],
      { account: service.account }
    );

    await chainVIN.write.addServiceRecord(
      [1n, 0, 30000n, "Service3", "ipfs://3"],
      { account: service.account }
    );

    status =
      await chainVIN.read.getVerificationStatus([1n]);

    assert.equal(Number(status), 2);
  });

  it("transfers vehicle NFT ownership", async function () {
    const {
      chainVIN,
      owner,
      buyer,
    } = await deployFixture();

    const hash = vinHash("VIN_TRANSFER");

    await chainVIN.write.registerVehicle(
      [hash, "Toyota", "Supra", 2020],
      { account: owner.account }
    );

    await chainVIN.write.transferVehicle(
      [buyer.account.address, 1n],
      { account: owner.account }
    );

    const newOwner =
      await chainVIN.read.ownerOf([1n]);

    assert.equal(
      newOwner.toLowerCase(),
      buyer.account.address.toLowerCase()
    );
  });

  it("rejects service record from unverified user", async function () {
  const { chainVIN, owner, randomUser } = await deployFixture();

  const hash = vinHash("VIN_UNVERIFIED_SERVICE");

  await chainVIN.write.registerVehicle(
    [hash, "Honda", "Civic", 2019],
    { account: owner.account }
  );

  await assert.rejects(
    chainVIN.write.addServiceRecord(
      [1n, 0, 100000n, "Fake service", "ipfs://fake"],
      { account: randomUser.account }
    )
  );
});

it("rejects duplicate VIN registration", async function () {
  const { chainVIN, owner, buyer } = await deployFixture();

  const hash = vinHash("VIN_DUPLICATE");

  await chainVIN.write.registerVehicle(
    [hash, "BMW", "X5", 2020],
    { account: owner.account }
  );

  await assert.rejects(
    chainVIN.write.registerVehicle(
      [hash, "BMW", "X5", 2020],
      { account: buyer.account }
    )
  );
});

it("rejects vehicle transfer from non-owner", async function () {
  const { chainVIN, owner, buyer, randomUser } = await deployFixture();

  const hash = vinHash("VIN_NON_OWNER_TRANSFER");

  await chainVIN.write.registerVehicle(
    [hash, "Tesla", "Model 3", 2022],
    { account: owner.account }
  );

  await assert.rejects(
    chainVIN.write.transferVehicle(
      [buyer.account.address, 1n],
      { account: randomUser.account }
    )
  );
});  

});
