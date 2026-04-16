import { useState, useEffect } from 'react';
import { parseEther } from 'ethers';
import { useWeb3 } from './hooks/useWeb3';
import { fetchAllCampaigns, getPlatformContract, getCampaignContract, fetchDashboardData } from './utils/contracts';

// Components
import Navbar from './components/Navbar';
import Toast from './components/Toast';

// Pages
import HomePage from './pages/HomePage';
import BrowsePage from './pages/BrowsePage';
import CreatePage from './pages/CreatePage';
import DetailsPage from './pages/DetailsPage';
import DashboardPage from './pages/DashboardPage';

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const { address, provider, signer, connect, disconnect, isConnecting, networkError } = useWeb3();

  // Campaign data
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  // Create campaign form
  const [newCampaign, setNewCampaign] = useState({ title: '', description: '', goal: '' });
  const [isCreating, setIsCreating] = useState(false);

  // Donation
  const [donationAmount, setDonationAmount] = useState('');
  const [isDonating, setIsDonating] = useState(false);

  // Milestones
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [milestoneAmount, setMilestoneAmount] = useState('');
  const [isHandlingMilestone, setIsHandlingMilestone] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [campaignMilestones, setCampaignMilestones] = useState([]);

  // Dashboard
  const [dashboardData, setDashboardData] = useState({ totalDonated: 0n, supportedCount: 0, myCampaigns: [] });
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => setToast({ message, type });

  // ─── Data Loading ───────────────────────────────────────────

  const loadCampaigns = async () => {
    if (!provider) return;
    setLoading(true);
    try {
      setCampaigns(await fetchAllCampaigns(provider));
    } catch {
      showToast('Failed to load campaigns. Is the blockchain running?', 'error');
    }
    setLoading(false);
  };

  const refreshSelectedCampaign = async () => {
    if (!provider || !selectedCampaign) return;
    const all = await fetchAllCampaigns(provider);
    setCampaigns(all);
    const updated = all.find((c) => c.address === selectedCampaign.address);
    if (updated) setSelectedCampaign(updated);
  };

  const loadMilestones = async (addr) => {
    if (!provider || !addr) return;
    try {
      const contract = getCampaignContract(addr, provider);
      setCampaignMilestones(await contract.getMilestones());
    } catch {
      // Milestone load failed silently
    }
  };

  const viewCampaign = (c) => {
    setSelectedCampaign(c);
    setCampaignMilestones([]);
    setActiveTab('details');
  };

  // ─── Effects ────────────────────────────────────────────────

  useEffect(() => { if (provider) loadCampaigns(); }, [provider]);

  useEffect(() => {
    if (activeTab === 'details' && selectedCampaign && provider) loadMilestones(selectedCampaign.address);
  }, [activeTab, selectedCampaign, provider]);

  useEffect(() => {
    if (activeTab === 'dashboard' && provider && address) {
      setLoadingDashboard(true);
      fetchDashboardData(provider, address).then((d) => { setDashboardData(d); setLoadingDashboard(false); });
    }
  }, [activeTab, provider, address]);

  // ─── Handlers ───────────────────────────────────────────────

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!signer) return showToast('Please connect your wallet first', 'warning');
    if (!newCampaign.title.trim() || !newCampaign.description.trim() || !newCampaign.goal) return showToast('Please fill in all fields', 'warning');
    if (Number(newCampaign.goal) <= 0) return showToast('Goal must be greater than 0', 'warning');

    try {
      setIsCreating(true);
      const tx = await getPlatformContract(signer).createCampaign(newCampaign.title.trim(), newCampaign.description.trim(), parseEther(newCampaign.goal.toString()));
      showToast('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      setNewCampaign({ title: '', description: '', goal: '' });
      showToast(`✅ Campaign "${newCampaign.title}" created successfully!`);
      setActiveTab('browse');
      await loadCampaigns();
    } catch (err) {
      const reason = err?.reason || err?.info?.error?.message || err?.message || '';
      if (err.code === 'ACTION_REJECTED' || err.code === 4001) showToast('Transaction rejected in MetaMask', 'warning');
      else if (reason.includes('insufficient funds')) showToast('Insufficient ETH for gas fees', 'error');
      else showToast('Failed to create campaign: ' + (reason || 'Unknown error'), 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!signer || !selectedCampaign) return showToast('Please connect your wallet', 'warning');
    if (!donationAmount || Number(donationAmount) <= 0) return showToast('Please enter a valid amount', 'warning');

    try {
      setIsDonating(true);
      const tx = await getCampaignContract(selectedCampaign.address, signer).donate({ value: parseEther(donationAmount.toString()) });
      showToast('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      showToast(`✅ Donated ${donationAmount} ETH successfully!`);
      setDonationAmount('');
      await refreshSelectedCampaign();
    } catch (err) {
      if (err.code === 'ACTION_REJECTED' || err.code === 4001) showToast('Transaction rejected in MetaMask', 'warning');
      else showToast('Donation failed: ' + (err?.reason || err?.message || 'Unknown error'), 'error');
    } finally {
      setIsDonating(false);
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!signer || !selectedCampaign) return;
    if (!milestoneDesc.trim() || !milestoneAmount || Number(milestoneAmount) <= 0) return showToast('Please fill in all milestone fields', 'warning');

    try {
      setIsHandlingMilestone(true);
      const tx = await getCampaignContract(selectedCampaign.address, signer).addMilestone(milestoneDesc.trim(), parseEther(milestoneAmount.toString()));
      showToast('Transaction submitted! Waiting for confirmation...');
      await tx.wait();
      showToast('✅ Milestone added successfully!');
      setMilestoneDesc(''); setMilestoneAmount('');
      await refreshSelectedCampaign();
      await loadMilestones(selectedCampaign.address);
    } catch (err) {
      const reason = err?.reason || err?.message || '';
      if (err.code === 'ACTION_REJECTED' || err.code === 4001) showToast('Transaction rejected in MetaMask', 'warning');
      else if (reason.includes('Milestones exceed goal')) showToast('Milestone amount exceeds campaign goal', 'error');
      else showToast('Error adding milestone: ' + (reason || 'Unknown error'), 'error');
    } finally {
      setIsHandlingMilestone(false);
    }
  };

  const handleUploadProofAndRelease = async (milestoneId) => {
    if (!signer || !selectedCampaign || !proofFile) return showToast('Please select a proof file', 'warning');

    try {
      setIsHandlingMilestone(true);
      const contract = getCampaignContract(selectedCampaign.address, signer);
      const mockHash = 'ipfs://QmProof_' + proofFile.name.replace(/\s+/g, '_') + '_' + Date.now();

      const tx1 = await contract.uploadProof(milestoneId, mockHash);
      showToast('Uploading proof on-chain...');
      await tx1.wait();

      const tx2 = await contract.releaseFunds(milestoneId);
      showToast('Releasing funds...');
      await tx2.wait();

      showToast('✅ Proof uploaded and funds released!');
      setProofFile(null);
      await refreshSelectedCampaign();
      await loadMilestones(selectedCampaign.address);
    } catch (e) {
      const reason = e?.reason || e?.message || '';
      if (e.code === 'ACTION_REJECTED' || e.code === 4001) showToast('Transaction rejected in MetaMask', 'warning');
      else if (reason.includes('Insufficient balance')) showToast('Contract has insufficient ETH. Collect more donations first.', 'error');
      else showToast('Error: ' + (reason || 'Transaction failed'), 'error');
    } finally {
      setIsHandlingMilestone(false);
    }
  };

  // ─── Render ─────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        address={address}
        connect={connect}
        disconnect={disconnect}
        isConnecting={isConnecting}
        networkError={networkError}
      />

      <main className="flex-1 container mx-auto px-4 py-8">
        {activeTab === 'home' && <HomePage onTabChange={setActiveTab} />}

        {activeTab === 'browse' && (
          <BrowsePage campaigns={campaigns} loading={loading} onRefresh={loadCampaigns} onViewCampaign={viewCampaign} onCreateClick={() => setActiveTab('create')} />
        )}

        {activeTab === 'create' && (
          <CreatePage newCampaign={newCampaign} setNewCampaign={setNewCampaign} onSubmit={handleCreateCampaign} isCreating={isCreating} address={address} />
        )}

        {activeTab === 'details' && selectedCampaign && (
          <DetailsPage
            campaign={selectedCampaign}
            milestones={campaignMilestones}
            address={address}
            donationAmount={donationAmount}
            setDonationAmount={setDonationAmount}
            isDonating={isDonating}
            onDonate={handleDonate}
            milestoneDesc={milestoneDesc}
            setMilestoneDesc={setMilestoneDesc}
            milestoneAmount={milestoneAmount}
            setMilestoneAmount={setMilestoneAmount}
            isHandlingMilestone={isHandlingMilestone}
            onAddMilestone={handleAddMilestone}
            proofFile={proofFile}
            setProofFile={setProofFile}
            onUploadProofAndRelease={handleUploadProofAndRelease}
            onBack={() => setActiveTab('browse')}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage dashboardData={dashboardData} loadingDashboard={loadingDashboard} address={address} onViewCampaign={viewCampaign} />
        )}
      </main>
    </div>
  );
}

export default App;
