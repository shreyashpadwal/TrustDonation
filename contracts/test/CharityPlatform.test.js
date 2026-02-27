const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CharityPlatform", function () {
    let charityPlatform;
    let campaign;
    let owner;
    let donor1;
    let donor2;

    beforeEach(async function () {
        [owner, donor1, donor2] = await ethers.getSigners();

        const CharityPlatform = await ethers.getContractFactory("CharityPlatform");
        charityPlatform = await CharityPlatform.deploy();
    });

    it("Should create a campaign and emit event", async function () {
        const title = "Help building a school";
        const desc = "We need funds for a new school.";
        const goal = ethers.parseEther("10");

        await expect(charityPlatform.createCampaign(title, desc, goal))
            .to.emit(charityPlatform, "CampaignCreated");

        const campaigns = await charityPlatform.getDeployedCampaigns();
        expect(campaigns.length).to.equal(1);

        // Connect to the deployed campaign
        const Campaign = await ethers.getContractFactory("Campaign");
        campaign = await Campaign.attach(campaigns[0]);

        expect(await campaign.owner()).to.equal(owner.address);
        expect(await campaign.title()).to.equal(title);
        expect(await campaign.goalAmount()).to.equal(goal);
    });

    describe("Campaign core operations", function () {
        beforeEach(async function () {
            await charityPlatform.createCampaign("Test Campaign", "Test Desc", ethers.parseEther("10"));
            const campaigns = await charityPlatform.getDeployedCampaigns();
            const Campaign = await ethers.getContractFactory("Campaign");
            campaign = await Campaign.attach(campaigns[0]);
        });

        it("Should accept donations and update balance", async function () {
            const donationAmount = ethers.parseEther("1");

            await expect(campaign.connect(donor1).donate({ value: donationAmount }))
                .to.emit(campaign, "DonationReceived")
                .withArgs(donor1.address, donationAmount);

            expect(await campaign.donations(donor1.address)).to.equal(donationAmount);
            expect(await campaign.totalRaised()).to.equal(donationAmount);
        });

        it("Should add a milestone", async function () {
            await expect(campaign.addMilestone("Foundation", ethers.parseEther("5")))
                .to.emit(campaign, "MilestoneAdded")
                .withArgs(0, "Foundation", ethers.parseEther("5"));

            const milestones = await campaign.getMilestones();
            expect(milestones.length).to.equal(1);
            expect(milestones[0].description).to.equal("Foundation");
            expect(milestones[0].amount).to.equal(ethers.parseEther("5"));
        });

        it("Should not allow milestones exceeding goal", async function () {
            await expect(campaign.addMilestone("Too big", ethers.parseEther("11")))
                .to.be.revertedWith("Milestones exceed goal");
        });

        it("Should handle milestone lifecycle (upload proof and release funds)", async function () {
            const milestoneAmount = ethers.parseEther("5");
            await campaign.addMilestone("Foundation", milestoneAmount);

            // Attempting to release before donating enough should fail
            await expect(campaign.releaseFunds(0))
                .to.be.revertedWith("Proof must be uploaded first");

            // Upload proof
            const proofHash = "QmTestProofHash";
            await expect(campaign.uploadProof(0, proofHash))
                .to.emit(campaign, "ProofUploaded")
                .withArgs(0, proofHash);

            // Donate enough funds
            await campaign.connect(donor1).donate({ value: ethers.parseEther("6") });

            // Release funds
            await expect(campaign.releaseFunds(0))
                .to.emit(campaign, "FundsReleased")
                .withArgs(0, milestoneAmount);

            const milestones = await campaign.getMilestones();
            expect(milestones[0].completed).to.be.true;
        });

        it("Should block non-owner from adding milestone", async function () {
            await expect(campaign.connect(donor1).addMilestone("Fake", ethers.parseEther("1")))
                .to.be.revertedWith("Only owner can call this");
        });
    });
});
