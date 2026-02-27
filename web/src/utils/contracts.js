import { Contract } from 'ethers';
import { platformAddress } from '../contractAddress';
import platformABI from '../CharityPlatformABI.json';
import campaignABI from '../CampaignABI.json';

export const getPlatformContract = (providerOrSigner) => {
    return new Contract(platformAddress, platformABI, providerOrSigner);
};

export const getCampaignContract = (address, providerOrSigner) => {
    return new Contract(address, campaignABI, providerOrSigner);
};

export const fetchAllCampaigns = async (provider) => {
    try {
        const platform = getPlatformContract(provider);
        const campaignAddresses = await platform.getDeployedCampaigns();

        const campaigns = await Promise.all(
            campaignAddresses.map(async (address) => {
                const campaign = getCampaignContract(address, provider);
                const summary = await campaign.getSummary();

                return {
                    address,
                    owner: summary[0],
                    title: summary[1],
                    description: summary[2],
                    goalAmount: summary[3],
                    totalRaised: summary[4],
                    isActive: summary[5],
                    milisecondsCount: summary[6]
                };
            })
        );

        return campaigns;
    } catch (error) {
        console.error("Error fetching campaigns:", error);
        return [];
    }
};

export const fetchDashboardData = async (provider, userAddress) => {
    try {
        const platform = getPlatformContract(provider);
        const campaignAddresses = await platform.getDeployedCampaigns();

        let totalDonated = 0n;
        let supportedCount = 0;
        const myCampaigns = [];

        await Promise.all(
            campaignAddresses.map(async (address) => {
                const campaign = getCampaignContract(address, provider);
                const summary = await campaign.getSummary();

                // Check if user donated
                try {
                    const donation = await campaign.donations(userAddress);
                    if (donation > 0n) {
                        totalDonated += donation;
                        supportedCount++;
                    }
                } catch (e) { console.error(e); }

                // Check if user owns the campaign
                if (summary[0].toLowerCase() === userAddress.toLowerCase()) {
                    myCampaigns.push({
                        address,
                        owner: summary[0],
                        title: summary[1],
                        description: summary[2],
                        goalAmount: summary[3],
                        totalRaised: summary[4],
                        isActive: summary[5],
                        milisecondsCount: summary[6]
                    });
                }
            })
        );

        return { totalDonated, supportedCount, myCampaigns };
    } catch (error) {
        console.error("Error fetching dashboard data:", error);
        return { totalDonated: 0n, supportedCount: 0, myCampaigns: [] };
    }
};
