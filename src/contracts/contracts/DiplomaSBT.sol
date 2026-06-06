// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract DiplomaSBT is ERC721, AccessControl {
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant REVOKER_ROLE = keccak256("REVOKER_ROLE");

    uint256 private nextTokenId;

    struct DiplomaRecord {
        bytes32 metadataHash;
        address issuer;
        uint256 issuedAt;
        bool revoked;
    }

    mapping(uint256 => DiplomaRecord) private diplomaRecords;

    event DiplomaMinted(
        uint256 indexed tokenId,
        address indexed student,
        address indexed issuer,
        bytes32 metadataHash
    );

    event DiplomaRevoked(uint256 indexed tokenId, address indexed revokedBy);

    error SoulboundTransferNotAllowed();
    error InvalidStudentAddress();
    error InvalidMetadataHash();
    error DiplomaDoesNotExist();
    error DiplomaAlreadyRevoked();

    constructor(
        address admin
    ) ERC721("University Diploma Soulbound Token", "UDSBT") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ISSUER_ROLE, admin);
        _grantRole(REVOKER_ROLE, admin);
    }

    function mintDiploma(
        address student,
        bytes32 metadataHash
    ) external onlyRole(ISSUER_ROLE) returns (uint256) {
        if (student == address(0)) {
            revert InvalidStudentAddress();
        }

        if (metadataHash == bytes32(0)) {
            revert InvalidMetadataHash();
        }

        nextTokenId++;
        uint256 tokenId = nextTokenId;

        _safeMint(student, tokenId);

        diplomaRecords[tokenId] = DiplomaRecord({
            metadataHash: metadataHash,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            revoked: false
        });

        emit DiplomaMinted(tokenId, student, msg.sender, metadataHash);

        return tokenId;
    }

    function revokeDiploma(uint256 tokenId) external onlyRole(REVOKER_ROLE) {
        if (_ownerOf(tokenId) == address(0)) {
            revert DiplomaDoesNotExist();
        }

        if (diplomaRecords[tokenId].revoked) {
            revert DiplomaAlreadyRevoked();
        }

        diplomaRecords[tokenId].revoked = true;

        emit DiplomaRevoked(tokenId, msg.sender);
    }

    function getDiplomaRecord(
        uint256 tokenId
    )
        external
        view
        returns (
            bytes32 metadataHash,
            address issuer,
            uint256 issuedAt,
            bool revoked,
            address owner
        )
    {
        if (_ownerOf(tokenId) == address(0)) {
            revert DiplomaDoesNotExist();
        }

        DiplomaRecord memory record = diplomaRecords[tokenId];

        return (
            record.metadataHash,
            record.issuer,
            record.issuedAt,
            record.revoked,
            ownerOf(tokenId)
        );
    }

    function isValid(uint256 tokenId) external view returns (bool) {
        if (_ownerOf(tokenId) == address(0)) {
            return false;
        }

        return !diplomaRecords[tokenId].revoked;
    }

    function approve(address, uint256) public pure override {
        revert SoulboundTransferNotAllowed();
    }

    function setApprovalForAll(address, bool) public pure override {
        revert SoulboundTransferNotAllowed();
    }

    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);

        if (from != address(0) && to != address(0)) {
            revert SoulboundTransferNotAllowed();
        }

        return super._update(to, tokenId, auth);
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
