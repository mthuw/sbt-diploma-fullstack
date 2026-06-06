const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying DiplomaSBT contract...");
  console.log("Deployer address:", deployer.address);

  const DiplomaSBT = await ethers.getContractFactory("DiplomaSBT");
  const diplomaSBT = await DiplomaSBT.deploy(deployer.address);

  await diplomaSBT.waitForDeployment();

  const contractAddress = await diplomaSBT.getAddress();

  console.log("DiplomaSBT deployed successfully.");
  console.log("Contract address:", contractAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
