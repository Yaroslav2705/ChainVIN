◇ injected env (3) from .env // tip: ⌁ auth for agents [www.vestauth.com]
// Sources flattened with hardhat v3.4.4 https://hardhat.org

// SPDX-License-Identifier: MIT

// File npm/@openzeppelin/contracts@5.6.1/utils/Context.sol

// Original license: SPDX_License_Identifier: MIT
// OpenZeppelin Contracts (last updated v5.0.1) (utils/Context.sol)

pragma solidity ^0.8.20;

/**
 * @dev Provides information about the current execution context, including the
 * sender of the transaction and its data. While these are generally available
 * via msg.sender and msg.data, they should not be accessed in such a direct
 * manner, since when dealing with meta-transactions the account sending and
 * paying for execution may not be the actual sender (as far as an application
 * is concerned).
 *
 * This contract is only required for intermediate, library-like contracts.
 */
abstract contract Context {
    function _msgSender() internal view virtual returns (address) {
        return msg.sender;
    }

    function _msgData() internal view virtual returns (bytes calldata) {
        return msg.data;
    }

    function _contextSuffixLength() internal view virtual returns (uint256) {
        return 0;
    }
}


// File npm/@openzeppelin/contracts@5.6.1/access/Ownable.sol

// Original license: SPDX_License_Identifier: MIT
// OpenZeppelin Contracts (last updated v5.0.0) (access/Ownable.sol)

pragma solidity ^0.8.20;

/**
 * @dev Contract module which provides a basic access control mechanism, where
 * there is an account (an owner) that can be granted exclusive access to
 * specific functions.
 *
 * The initial owner is set to the address provided by the deployer. This can
 * later be changed with {transferOwnership}.
 *
 * This module is used through inheritance. It will make available the modifier
 * `onlyOwner`, which can be applied to your functions to restrict their use to
 * the owner.
 */
abstract contract Ownable is Context {
    address private _owner;

    /**
     * @dev The caller account is not authorized to perform an operation.
     */
    error OwnableUnauthorizedAccount(address account);

    /**
     * @dev The owner is not a valid owner account. (eg. `address(0)`)
     */
    error OwnableInvalidOwner(address owner);

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    /**
     * @dev Initializes the contract setting the address provided by the deployer as the initial owner.
     */
    constructor(address initialOwner) {
        if (initialOwner == address(0)) {
            revert OwnableInvalidOwner(address(0));
        }
        _transferOwnership(initialOwner);
    }

    /**
     * @dev Throws if called by any account other than the owner.
     */
    modifier onlyOwner() {
        _checkOwner();
        _;
    }

    /**
     * @dev Returns the address of the current owner.
     */
    function owner() public view virtual returns (address) {
        return _owner;
    }

    /**
     * @dev Throws if the sender is not the owner.
     */
    function _checkOwner() internal view virtual {
        if (owner() != _msgSender()) {
            revert OwnableUnauthorizedAccount(_msgSender());
        }
    }

    /**
     * @dev Leaves the contract without owner. It will not be possible to call
     * `onlyOwner` functions. Can only be called by the current owner.
     *
     * NOTE: Renouncing ownership will leave the contract without an owner,
     * thereby disabling any functionality that is only available to the owner.
     */
    function renounceOwnership() public virtual onlyOwner {
        _transferOwnership(address(0));
    }

    /**
     * @dev Transfers ownership of the contract to a new account (`newOwner`).
     * Can only be called by the current owner.
     */
    function transferOwnership(address newOwner) public virtual onlyOwner {
        if (newOwner == address(0)) {
            revert OwnableInvalidOwner(address(0));
        }
        _transferOwnership(newOwner);
    }

    /**
     * @dev Transfers ownership of the contract to a new account (`newOwner`).
     * Internal function without access restriction.
     */
    function _transferOwnership(address newOwner) internal virtual {
        address oldOwner = _owner;
        _owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }
}


// File contracts/ChainVIN.sol

// Original license: SPDX_License_Identifier: MIT
pragma solidity ^0.8.24;

contract ChainVIN is Ownable {
    enum RecordType {
        Maintenance,
        Inspection,
        Accident,
        MileageUpdate,
        OwnershipTransfer
    }

    struct Vehicle {
        uint256 id;
        bytes32 vinHash;
        string model;
        uint16 year;
        address currentOwner;
        bool exists;
        uint256 createdAt;
        uint256 lastMileage;
    }

    struct ServiceRecord {
        uint256 vehicleId;
        RecordType recordType;
        uint256 mileage;
        string dataHash;
        address addedBy;
        uint256 timestamp;
        bool suspicious;
    }

    uint256 public vehicleCounter;

    mapping(uint256 => Vehicle) private vehicles;
    mapping(bytes32 => uint256) private vehicleIdByVinHash;
    mapping(uint256 => ServiceRecord[]) private records;
    mapping(address => bool) public verifiedServiceCenters;

    event VehicleRegistered(
        uint256 indexed vehicleId,
        bytes32 indexed vinHash,
        address indexed owner
    );

    event ServiceCenterVerified(
        address indexed serviceCenter,
        bool status
    );

    event ServiceRecordAdded(
        uint256 indexed vehicleId,
        RecordType recordType,
        uint256 mileage,
        bool suspicious
    );

    event VehicleTransferred(
        uint256 indexed vehicleId,
        address indexed previousOwner,
        address indexed newOwner
    );

    constructor() Ownable(msg.sender) {}

    modifier vehicleExists(uint256 vehicleId) {
        require(vehicles[vehicleId].exists, "Vehicle does not exist");
        _;
    }

    modifier onlyVehicleOwner(uint256 vehicleId) {
        require(
            vehicles[vehicleId].currentOwner == msg.sender,
            "Not vehicle owner"
        );
        _;
    }

    modifier onlyVerifiedServiceCenter() {
        require(
            verifiedServiceCenters[msg.sender],
            "Not verified service center"
        );
        _;
    }

    function registerVehicle(
        bytes32 vinHash,
        string calldata model,
        uint16 year
    ) external returns (uint256) {
        require(vinHash != bytes32(0), "Invalid VIN hash");
        require(vehicleIdByVinHash[vinHash] == 0, "Vehicle already registered");
        require(year >= 1886, "Invalid year");

        vehicleCounter++;

        vehicles[vehicleCounter] = Vehicle({
            id: vehicleCounter,
            vinHash: vinHash,
            model: model,
            year: year,
            currentOwner: msg.sender,
            exists: true,
            createdAt: block.timestamp,
            lastMileage: 0
        });

        vehicleIdByVinHash[vinHash] = vehicleCounter;

        emit VehicleRegistered(vehicleCounter, vinHash, msg.sender);

        return vehicleCounter;
    }

    function setServiceCenterStatus(
        address serviceCenter,
        bool status
    ) external onlyOwner {
        require(serviceCenter != address(0), "Invalid address");

        verifiedServiceCenters[serviceCenter] = status;

        emit ServiceCenterVerified(serviceCenter, status);
    }

    function addServiceRecord(
        uint256 vehicleId,
        RecordType recordType,
        uint256 mileage,
        string calldata dataHash
    )
        external
        vehicleExists(vehicleId)
        onlyVerifiedServiceCenter
    {
        bool suspicious = false;

        if (
            vehicles[vehicleId].lastMileage > 0 &&
            mileage < vehicles[vehicleId].lastMileage
        ) {
            suspicious = true;
        }

        records[vehicleId].push(
            ServiceRecord({
                vehicleId: vehicleId,
                recordType: recordType,
                mileage: mileage,
                dataHash: dataHash,
                addedBy: msg.sender,
                timestamp: block.timestamp,
                suspicious: suspicious
            })
        );

        if (mileage > vehicles[vehicleId].lastMileage) {
            vehicles[vehicleId].lastMileage = mileage;
        }

        emit ServiceRecordAdded(
            vehicleId,
            recordType,
            mileage,
            suspicious
        );
    }

    function transferVehicle(
        uint256 vehicleId,
        address newOwner
    )
        external
        vehicleExists(vehicleId)
        onlyVehicleOwner(vehicleId)
    {
        require(newOwner != address(0), "Invalid new owner");
        require(newOwner != msg.sender, "Already owner");

        address previousOwner = vehicles[vehicleId].currentOwner;

        vehicles[vehicleId].currentOwner = newOwner;

        records[vehicleId].push(
            ServiceRecord({
                vehicleId: vehicleId,
                recordType: RecordType.OwnershipTransfer,
                mileage: vehicles[vehicleId].lastMileage,
                dataHash: "",
                addedBy: msg.sender,
                timestamp: block.timestamp,
                suspicious: false
            })
        );

        emit VehicleTransferred(
            vehicleId,
            previousOwner,
            newOwner
        );
    }

    function getVehicle(
        uint256 vehicleId
    )
        external
        view
        vehicleExists(vehicleId)
        returns (Vehicle memory)
    {
        return vehicles[vehicleId];
    }

    function getVehicleIdByVinHash(
        bytes32 vinHash
    )
        external
        view
        returns (uint256)
    {
        return vehicleIdByVinHash[vinHash];
    }

    function getVehicleRecords(
        uint256 vehicleId
    )
        external
        view
        vehicleExists(vehicleId)
        returns (ServiceRecord[] memory)
    {
        return records[vehicleId];
    }

    function getRecordsCount(
        uint256 vehicleId
    )
        external
        view
        vehicleExists(vehicleId)
        returns (uint256)
    {
        return records[vehicleId].length;
    }
}

