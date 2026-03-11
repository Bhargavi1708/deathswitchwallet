import hre from "hardhat";

async function main() {

  const accounts = await hre.ethers.getSigners();

  const owner = accounts[1]; // use Account #1

  const DeathSwitch = await hre.ethers.getContractFactory("DeathSwitch", owner);

  const contract = await DeathSwitch.deploy();

  await contract.waitForDeployment();

  console.log("DeathSwitch deployed to:", await contract.getAddress());

}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});