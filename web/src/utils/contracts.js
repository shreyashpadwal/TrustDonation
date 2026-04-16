import { Contract } from 'ethers';
import { platformAddress } from '../contracts/contractAddress';
import platformABI from '../contracts/CharityPlatformABI.json';
import campaignABI from '../contracts/CampaignABI.json';

/**
 * Get an ethers.Contract instance for the CharityPlatform factory
 */
export const getPlatformContract = (providerOrSigner) => {
  return new Contract(platformAddress, platformABI, providerOrSigner);
};

/**
 * Get an ethers.Contract instance for a specific Campaign
 */
export const getCampaignContract = (address, providerOrSigner) => {
  return new Contract(address, campaignABI, providerOrSigner);
};

/**
 * Fetch all campaigns from the CharityPlatform contract
 */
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
          milestonesCount: summary[6],
        };
      })
    );

    return campaigns;
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return [];
  }
};

/**
 * Fetch dashboard data for a specific user
 */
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
        } catch (e) {
          // Donation lookup failed — skip
        }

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
            milestonesCount: summary[6],
          });
        }
      })
    );

    return { totalDonated, supportedCount, myCampaigns };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return { totalDonated: 0n, supportedCount: 0, myCampaigns: [] };
  }
};
