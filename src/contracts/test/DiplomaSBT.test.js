const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DiplomaSBT", function () {
  let diplomaSBT;
  let admin;
  let issuer;
  let revoker;
  let student;
  let attacker;

  beforeEach(async function () {
    [admin, issuer, revoker, student, attacker] = await ethers.getSigners();

    const DiplomaSBT = await ethers.getContractFactory("DiplomaSBT");
    diplomaSBT = await DiplomaSBT.deploy(admin.address);
    await diplomaSBT.waitForDeployment();

    const ISSUER_ROLE = await diplomaSBT.ISSUER_ROLE();
    const REVOKER_ROLE = await diplomaSBT.REVOKER_ROLE();

    await diplomaSBT.connect(admin).grantRole(ISSUER_ROLE, issuer.address);
    await diplomaSBT.connect(admin).grantRole(REVOKER_ROLE, revoker.address);
  });

  it("should allow an authorized issuer to mint a diploma SBT", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("student diploma metadata"),
    );

    await diplomaSBT.connect(issuer).mintDiploma(student.address, metadataHash);

    expect(await diplomaSBT.ownerOf(1)).to.equal(student.address);

    const record = await diplomaSBT.getDiplomaRecord(1);

    expect(record.metadataHash).to.equal(metadataHash);
    expect(record.issuer).to.equal(issuer.address);
    expect(record.revoked).to.equal(false);
    expect(record.owner).to.equal(student.address);
  });

  it("should prevent unauthorized users from minting", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("fake diploma metadata"),
    );

    await expect(
      diplomaSBT.connect(attacker).mintDiploma(student.address, metadataHash),
    ).to.be.reverted;
  });

  it("should block transferFrom because the token is soulbound", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("student diploma metadata"),
    );

    await diplomaSBT.connect(issuer).mintDiploma(student.address, metadataHash);

    await expect(
      diplomaSBT
        .connect(student)
        .transferFrom(student.address, attacker.address, 1),
    ).to.be.revertedWithCustomError(diplomaSBT, "SoulboundTransferNotAllowed");
  });

  it("should block safeTransferFrom because the token is soulbound", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("student diploma metadata"),
    );

    await diplomaSBT.connect(issuer).mintDiploma(student.address, metadataHash);

    await expect(
      diplomaSBT
        .connect(student)
        ["safeTransferFrom(address,address,uint256)"](
          student.address,
          attacker.address,
          1,
        ),
    ).to.be.revertedWithCustomError(diplomaSBT, "SoulboundTransferNotAllowed");
  });

  it("should allow an authorized revoker to revoke a diploma", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("student diploma metadata"),
    );

    await diplomaSBT.connect(issuer).mintDiploma(student.address, metadataHash);

    expect(await diplomaSBT.isValid(1)).to.equal(true);

    await diplomaSBT.connect(revoker).revokeDiploma(1);

    expect(await diplomaSBT.isValid(1)).to.equal(false);

    const record = await diplomaSBT.getDiplomaRecord(1);
    expect(record.revoked).to.equal(true);
  });

  it("should prevent unauthorized users from revoking", async function () {
    const metadataHash = ethers.keccak256(
      ethers.toUtf8Bytes("student diploma metadata"),
    );

    await diplomaSBT.connect(issuer).mintDiploma(student.address, metadataHash);

    await expect(diplomaSBT.connect(attacker).revokeDiploma(1)).to.be.reverted;
  });
});
