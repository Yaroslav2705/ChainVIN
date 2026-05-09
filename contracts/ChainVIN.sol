// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract ChainVIN is ERC721, Ownable {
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

    uint256 public vehicleCounter;

    mapping(uint256 => Vehicle) private vehicles;
    mapping(bytes32 => uint256) private tokenIdByVinHash;
    mapping(uint256 => ServiceRecord[]) private records;
    mapping(address => bool) public verifiedServiceCenters;

    event VehicleRegistered(
        uint256 indexed tokenId,
        bytes32 indexed vinHash,
        address indexed owner,
        string brand,
        string model,
        uint16 year
    );

    event ServiceCenterStatusChanged(
        address indexed serviceCenter,
        bool isVerified
    );

    event ServiceRecordAdded(
        uint256 indexed tokenId,
        RecordType recordType,
        uint256 mileage,
        bool isSuspicious
    );

    event VehicleOwnershipTransferred(
        uint256 indexed tokenId,
        address indexed from,
        address indexed to
    );

    constructor() ERC721("ChainVIN Vehicle Passport", "CVIN") Ownable(msg.sender) {}

    modifier vehicleExists(uint256 tokenId) {
        require(vehicles[tokenId].exists, "Vehicle does not exist");
        _;
    }

    modifier onlyVerifiedServiceCenter() {
        require(verifiedServiceCenters[msg.sender], "Not verified service center");
        _;
    }

    function registerVehicle(
        bytes32 vinHash,
        string calldata brand,
        string calldata model,
        uint16 year
    ) external returns (uint256) {
        require(vinHash != bytes32(0), "Invalid VIN hash");
        require(tokenIdByVinHash[vinHash] == 0, "Vehicle already registered");
        require(bytes(brand).length > 0, "Brand required");
        require(bytes(model).length > 0, "Model required");
        require(year >= 1886, "Invalid year");

        vehicleCounter++;
        uint256 tokenId = vehicleCounter;

        vehicles[tokenId] = Vehicle({
            tokenId: tokenId,
            vinHash: vinHash,
            brand: brand,
            model: model,
            year: year,
            createdAt: block.timestamp,
            lastMileage: 0,
            exists: true
        });

        tokenIdByVinHash[vinHash] = tokenId;

        _safeMint(msg.sender, tokenId);

        emit VehicleRegistered(
            tokenId,
            vinHash,
            msg.sender,
            brand,
            model,
            year
        );

        return tokenId;
    }

    function addServiceCenter(address serviceCenter) external onlyOwner {
        require(serviceCenter != address(0), "Invalid address");

        verifiedServiceCenters[serviceCenter] = true;

        emit ServiceCenterStatusChanged(serviceCenter, true);
    }

    function removeServiceCenter(address serviceCenter) external onlyOwner {
        require(serviceCenter != address(0), "Invalid address");

        verifiedServiceCenters[serviceCenter] = false;

        emit ServiceCenterStatusChanged(serviceCenter, false);
    }

    function addServiceRecord(
        uint256 tokenId,
        RecordType recordType,
        uint256 mileage,
        string calldata description,
        string calldata ipfsHash
    ) external vehicleExists(tokenId) onlyVerifiedServiceCenter {
        bool suspicious = false;

        if (
            vehicles[tokenId].lastMileage > 0 &&
            mileage < vehicles[tokenId].lastMileage
        ) {
            suspicious = true;
        }

        records[tokenId].push(
            ServiceRecord({
                tokenId: tokenId,
                recordType: recordType,
                mileage: mileage,
                description: description,
                ipfsHash: ipfsHash,
                actor: msg.sender,
                timestamp: block.timestamp,
                isSuspicious: suspicious
            })
        );

        if (mileage > vehicles[tokenId].lastMileage) {
            vehicles[tokenId].lastMileage = mileage;
        }

        emit ServiceRecordAdded(
            tokenId,
            recordType,
            mileage,
            suspicious
        );
    }

    function transferVehicle(address to, uint256 tokenId) external vehicleExists(tokenId) {
        address from = ownerOf(tokenId);

        require(to != address(0), "Invalid receiver");
        require(from == msg.sender, "Not vehicle owner");

        _transfer(from, to, tokenId);

        records[tokenId].push(
            ServiceRecord({
                tokenId: tokenId,
                recordType: RecordType.OwnershipTransfer,
                mileage: vehicles[tokenId].lastMileage,
                description: "Vehicle ownership transferred",
                ipfsHash: "",
                actor: msg.sender,
                timestamp: block.timestamp,
                isSuspicious: false
            })
        );

        emit VehicleOwnershipTransferred(tokenId, from, to);
    }

    function getVehicle(uint256 tokenId)
        external
        view
        vehicleExists(tokenId)
        returns (Vehicle memory)
    {
        return vehicles[tokenId];
    }

    function getTokenIdByVinHash(bytes32 vinHash)
        external
        view
        returns (uint256)
    {
        return tokenIdByVinHash[vinHash];
    }

    function getVehicleRecords(uint256 tokenId)
        external
        view
        vehicleExists(tokenId)
        returns (ServiceRecord[] memory)
    {
        return records[tokenId];
    }

    function getRecordsCount(uint256 tokenId)
        external
        view
        vehicleExists(tokenId)
        returns (uint256)
    {
        return records[tokenId].length;
    }

    function getVerificationStatus(uint256 tokenId)
        public
        view
        vehicleExists(tokenId)
        returns (VerificationStatus)
    {
        uint256 serviceRecordsCount = 0;

        for (uint256 i = 0; i < records[tokenId].length; i++) {
            if (records[tokenId][i].recordType != RecordType.OwnershipTransfer) {
                serviceRecordsCount++;
            }
        }

        if (serviceRecordsCount == 0) {
            return VerificationStatus.Unverified;
        }

        if (serviceRecordsCount < 3) {
            return VerificationStatus.Partial;
        }

        return VerificationStatus.Verified;
    }

    function hasSuspiciousRecords(uint256 tokenId)
        external
        view
        vehicleExists(tokenId)
        returns (bool)
    {
        for (uint256 i = 0; i < records[tokenId].length; i++) {
            if (records[tokenId][i].isSuspicious) {
                return true;
            }
        }

        return false;
    }
}
