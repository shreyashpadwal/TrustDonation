const hre = require("hardhat");
const fs = require('fs');

async function main() {
    console.log("Deploying CharityPlatform...");

    const platform = await hre.ethers.deployContract("CharityPlatform");
    await platform.waitForDeployment();

    const platformAddress = await platform.getAddress();
    console.log(`CharityPlatform deployed to: ${platformAddress}`);

    // Save the address to the frontend
    const addressInfo = `export const platformAddress = "${platformAddress}";`;
    fs.writeFileSync("../web/src/contracts/contractAddress.js", addressInfo);
    console.log("Address saved to web/src/contracts/contractAddress.js");

    // Copy ABIs
    const platformArtifact = require("../artifacts/contracts/CharityPlatform.sol/CharityPlatform.json");
    const campaignArtifact = require("../artifacts/contracts/Campaign.sol/Campaign.json");

    fs.writeFileSync("../web/src/contracts/CharityPlatformABI.json", JSON.stringify(platformArtifact.abi, null, 2));
    fs.writeFileSync("../web/src/contracts/CampaignABI.json", JSON.stringify(campaignArtifact.abi, null, 2));
    console.log("ABIs copied to web/src/contracts/");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
