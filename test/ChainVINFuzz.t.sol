// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "../contracts/ChainVIN.sol";

contract ChainVINFuzzTest is Test {
    ChainVIN chainVIN;

    address owner = address(0x1);
    address buyer = address(0x2);
    address service = address(0x3);
    address randomUser = address(0x4);

    function setUp() public {
        chainVIN = new ChainVIN();
        chainVIN.addServiceCenter(service);
    }

    function testFuzz_RegisterVehicle(
        bytes32 vinHash,
        string memory brand,
        string memory model,
        uint16 year
    ) public {
        vm.assume(vinHash != bytes32(0));
        vm.assume(bytes(brand).length > 0);
        vm.assume(bytes(model).length > 0);
        vm.assume(year >= 1886);

        vm.prank(owner);
        uint256 tokenId = chainVIN.registerVehicle(vinHash, brand, model, year);

        assertEq(chainVIN.ownerOf(tokenId), owner);

        ChainVIN.Vehicle memory vehicle = chainVIN.getVehicle(tokenId);

        assertEq(vehicle.vinHash, vinHash);
        assertEq(vehicle.brand, brand);
        assertEq(vehicle.model, model);
        assertEq(vehicle.year, year);
    }

    function testFuzz_MileageNeverDecreasesWithoutSuspiciousFlag(
        uint256 firstMileage,
        uint256 secondMileage
    ) public {
        firstMileage = bound(firstMileage, 1, 1_000_000);
        secondMileage = bound(secondMileage, 0, firstMileage - 1);

        bytes32 vinHash = keccak256("FUZZ_MILEAGE");

        vm.prank(owner);
        uint256 tokenId = chainVIN.registerVehicle(
            vinHash,
            "BMW",
            "M4",
            2020
        );

        vm.prank(service);
        chainVIN.addServiceRecord(
            tokenId,
            ChainVIN.RecordType.Inspection,
            firstMileage,
            "First inspection",
            "ipfs://first"
        );

        vm.prank(service);
        chainVIN.addServiceRecord(
            tokenId,
            ChainVIN.RecordType.Inspection,
            secondMileage,
            "Second inspection",
            "ipfs://second"
        );

        assertTrue(chainVIN.hasSuspiciousRecords(tokenId));
    }

    function testFuzz_OnlyOwnerCanTransferVehicle(address attacker) public {
        vm.assume(attacker != owner);
        vm.assume(attacker != address(0));

        bytes32 vinHash = keccak256("FUZZ_TRANSFER");

        vm.prank(owner);
        uint256 tokenId = chainVIN.registerVehicle(
            vinHash,
            "Audi",
            "RS6",
            2022
        );

        vm.prank(attacker);
        vm.expectRevert("Not vehicle owner");
        chainVIN.transferVehicle(buyer, tokenId);
    }

    function testFuzz_UnverifiedServiceCannotAddRecord(address unverified) public {
        vm.assume(unverified != service);
        vm.assume(unverified != address(0));

        bytes32 vinHash = keccak256("FUZZ_SERVICE");

        vm.prank(owner);
        uint256 tokenId = chainVIN.registerVehicle(
            vinHash,
            "Toyota",
            "Supra",
            2020
        );

        vm.prank(unverified);
        vm.expectRevert("Not verified service center");
        chainVIN.addServiceRecord(
            tokenId,
            ChainVIN.RecordType.Maintenance,
            100000,
            "Fake record",
            "ipfs://fake"
        );
    }
}
