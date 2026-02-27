import { useState, useEffect } from 'react'
import { Heart, Landmark, LayoutDashboard, Wallet, LogOut, PlusCircle } from 'lucide-react'
import { useWeb3 } from './Web3Provider'
import { fetchAllCampaigns, getPlatformContract, fetchDashboardData } from './utils/contracts'
import { formatEther, parseEther } from 'ethers'
import HomePage from './HomePage'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const { address, provider, signer, connect, disconnect, isConnecting } = useWeb3();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const [newCampaign, setNewCampaign] = useState({ title: '', description: '', goal: '' });
  const [isCreating, setIsCreating] = useState(false);

  const [donationAmount, setDonationAmount] = useState('');
  const [isDonating, setIsDonating] = useState(false);

  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [milestoneAmount, setMilestoneAmount] = useState('');
  const [isHandlingMilestone, setIsHandlingMilestone] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [campaignMilestones, setCampaignMilestones] = useState([]);

  const [dashboardData, setDashboardData] = useState({ totalDonated: 0n, supportedCount: 0, myCampaigns: [] });
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  const viewCampaign = (c) => {
    setSelectedCampaign(c);
    setCampaignMilestones([]);
    setActiveTab('details');
  };

  const loadCampaigns = async () => {
    if (!provider) return;
    setLoading(true);
    const data = await fetchAllCampaigns(provider);
    setCampaigns(data);
    setLoading(false);
  };

  const loadMilestones = async (campaignAddress) => {
    if (!provider || !campaignAddress) return;
    try {
      const contract = await import('./utils/contracts').then(m => m.getCampaignContract(campaignAddress, provider));
      const mils = await contract.getMilestones();
      setCampaignMilestones(mils);
    } catch (e) {
      console.error('Failed to load milestones', e);
    }
  };

  useEffect(() => { if (provider) loadCampaigns(); }, [provider]);
  useEffect(() => {
    if (activeTab === 'details' && selectedCampaign && provider) loadMilestones(selectedCampaign.address);
  }, [activeTab, selectedCampaign, provider]);
  useEffect(() => {
    if (activeTab === 'dashboard' && provider && address) {
      setLoadingDashboard(true);
      fetchDashboardData(provider, address).then(d => { setDashboardData(d); setLoadingDashboard(false); });
    }
  }, [activeTab, provider, address]);

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!signer) return alert('Please connect wallet first');
    try {
      setIsCreating(true);
      const platform = getPlatformContract(signer);
      const tx = await platform.createCampaign(newCampaign.title, newCampaign.description, parseEther(newCampaign.goal.toString()));
      await tx.wait();
      setNewCampaign({ title: '', description: '', goal: '' });
      setActiveTab('browse');
      loadCampaigns();
    } catch (err) { console.error(err); alert('Error creating campaign'); }
    finally { setIsCreating(false); }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!signer || !selectedCampaign) return alert('Please connect wallet');
    try {
      setIsDonating(true);
      const contract = await import('./utils/contracts').then(m => m.getCampaignContract(selectedCampaign.address, signer));
      const tx = await contract.donate({ value: parseEther(donationAmount.toString()) });
      await tx.wait();
      setDonationAmount('');
      alert('Donation successful!');
      loadCampaigns();
      setActiveTab('browse');
    } catch (err) { console.error(err); alert('Error donating'); }
    finally { setIsDonating(false); }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!signer || !selectedCampaign) return;
    try {
      setIsHandlingMilestone(true);
      const contract = await import('./utils/contracts').then(m => m.getCampaignContract(selectedCampaign.address, signer));
      const tx = await contract.addMilestone(milestoneDesc, parseEther(milestoneAmount.toString()));
      await tx.wait();
      alert('Milestone added!');
      setMilestoneDesc(''); setMilestoneAmount('');
      loadCampaigns(); setActiveTab('browse');
    } catch (e) { console.error(e); alert('Error adding milestone. Goal exceeded?'); }
    finally { setIsHandlingMilestone(false); }
  };

  const handleUploadProofAndRelease = async (milestoneId) => {
    if (!signer || !selectedCampaign) return;
    if (!proofFile) { alert('Please select a proof file before releasing funds.'); return; }
    const milestone = campaignMilestones[milestoneId];
    if (milestone && selectedCampaign.totalRaised < milestone.amount) {
      alert(`Cannot release funds yet!\n\nMilestone needs ${formatEther(milestone.amount)} ETH but the contract only has ${formatEther(selectedCampaign.totalRaised)} ETH donated.\n\nPlease collect more donations first.`);
      return;
    }
    try {
      setIsHandlingMilestone(true);
      const contract = await import('./utils/contracts').then(m => m.getCampaignContract(selectedCampaign.address, signer));
      const mockIpfsHash = 'ipfs://QmProof_' + proofFile.name.replace(/\s+/g, '_') + '_' + Date.now();
      const tx1 = await contract.uploadProof(milestoneId, mockIpfsHash);
      await tx1.wait();
      const tx2 = await contract.releaseFunds(milestoneId);
      await tx2.wait();
      alert('✅ Proof uploaded and funds released!\nProof Hash: ' + mockIpfsHash);
      setProofFile(null);
      loadCampaigns();
      loadMilestones(selectedCampaign.address);
    } catch (e) {
      console.error(e);
      const reason = e?.reason || e?.message || '';
      if (reason.includes('Insufficient balance')) alert('❌ Cannot release: Contract has insufficient ETH.\n\nMake sure donations have been made first.');
      else if (reason.includes('Proof must be uploaded')) alert('❌ Error: Proof was not saved on-chain.');
      else alert('❌ Error: ' + (reason || 'Transaction failed. Check console for details.'));
    } finally { setIsHandlingMilestone(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col font-sans">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
            <Heart className="w-8 h-8 text-rose-500 fill-rose-500/20" />
            <span className="text-xl font-bold tracking-tight">TrustDonation</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <button onClick={() => setActiveTab('browse')} className={`hover:text-rose-400 transition-colors ${activeTab === 'browse' ? 'text-rose-400' : ''}`}>Browse Campaigns</button>
            <button onClick={() => setActiveTab('create')} className={`hover:text-rose-400 transition-colors ${activeTab === 'create' ? 'text-rose-400' : ''}`}>Create Campaign</button>
            <button onClick={() => setActiveTab('dashboard')} className={`hover:text-rose-400 transition-colors ${activeTab === 'dashboard' ? 'text-rose-400' : ''}`}>Dashboard</button>
          </nav>
          <div className="flex items-center gap-4">
            {address ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 text-slate-300 text-sm border border-slate-700">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  {address.substring(0, 6)}...{address.substring(address.length - 4)}
                </div>
                <button title="Disconnect" onClick={disconnect} className="p-2 rounded-full bg-slate-800 hover:bg-rose-900/50 hover:text-rose-400 text-slate-400 font-medium transition-all active:scale-95">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button onClick={connect} disabled={isConnecting} className="flex items-center gap-2 px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-medium transition-all shadow-lg shadow-rose-500/20 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed">
                <Wallet className="w-4 h-4" />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">

        {activeTab === 'home' && (
          <HomePage onTabChange={setActiveTab} />
        )}

        {activeTab === 'browse' && (
          <div className="animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold">Active Campaigns</h2>
              <button onClick={loadCampaigns} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm border border-slate-700 transition-colors">Refresh</button>
            </div>
            {loading ? (
              <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-4 border-rose-500 border-t-transparent rounded-full"></div></div>
            ) : campaigns.length === 0 ? (
              <div className="text-center py-12 text-slate-400 border border-slate-800 rounded-2xl border-dashed">
                <p>No campaigns found on the network.</p>
                <button onClick={() => setActiveTab('create')} className="mt-4 text-rose-400 hover:underline">Create the first one!</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaigns.map((campaign) => (
                  <div key={campaign.address} onClick={() => viewCampaign(campaign)} className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-slate-700 transition-all hover:shadow-2xl hover:shadow-rose-900/10 cursor-pointer">
                    <div className="h-48 bg-slate-800 relative overflow-hidden flex items-center justify-center p-6 text-center">
                      <span className="text-slate-600 font-bold text-2xl group-hover:scale-105 transition-transform duration-500">{campaign.title}</span>
                      <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs font-medium text-white border border-white/10">{campaign.isActive ? 'Active' : 'Completed'}</div>
                    </div>
                    <div className="p-6 space-y-4">
                      <h3 className="text-xl font-bold leading-tight group-hover:text-rose-400 transition-colors">{campaign.title}</h3>
                      <p className="text-slate-400 text-sm line-clamp-2">{campaign.description}</p>
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-rose-400 font-medium">{formatEther(campaign.totalRaised)} ETH raised</span>
                          <span className="text-slate-500">{formatEther(campaign.goalAmount)} ETH goal</span>
                        </div>
                        <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full" style={{ width: `${Math.min((Number(formatEther(campaign.totalRaised)) / Number(formatEther(campaign.goalAmount))) * 100, 100)}%` }} />
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 pt-2 border-t border-slate-800/50">
                        By: {campaign.owner.substring(0, 6)}...{campaign.owner.substring(campaign.owner.length - 4)} ({campaign.milisecondsCount.toString()} Milestones)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'create' && (
          <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
              <div className="p-8 border-b border-slate-800 bg-slate-900/50 flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4 text-rose-400"><PlusCircle className="w-8 h-8" /></div>
                <h2 className="text-3xl font-bold">Create a Campaign</h2>
                <p className="text-slate-400 mt-2">Start a transparent, verifiable fundraiser recorded on the blockchain.</p>
              </div>
              <form onSubmit={handleCreateCampaign} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Campaign Title</label>
                  <input required value={newCampaign.title} onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none" placeholder="e.g., Clean Water Initiative" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Description</label>
                  <textarea required rows="4" value={newCampaign.description} onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none" placeholder="Detail your cause, goals, and how funds will be used..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Funding Goal (ETH)</label>
                  <input required type="number" step="0.01" min="0" value={newCampaign.goal} onChange={(e) => setNewCampaign({ ...newCampaign, goal: e.target.value })} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none" placeholder="0.00" />
                </div>
                <button type="submit" disabled={isCreating || !address} className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-xl shadow-rose-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                  {isCreating ? 'Deploying to Blockchain...' : (address ? 'Launch Campaign' : 'Connect Wallet to Launch')}
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'details' && selectedCampaign && (
          <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
            <button onClick={() => setActiveTab('browse')} className="text-slate-400 hover:text-white mb-6 flex items-center gap-2">&larr; Back to Campaigns</button>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                  <div className="h-64 bg-slate-800 flex items-center justify-center text-4xl font-bold text-slate-700">{selectedCampaign.title}</div>
                  <div className="p-8 space-y-6">
                    <div>
                      <div className="flex items-center gap-2 text-rose-400 text-sm font-medium mb-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                        {selectedCampaign.isActive ? 'Active Fundraiser' : 'Completed'}
                      </div>
                      <h1 className="text-3xl font-bold">{selectedCampaign.title}</h1>
                      <div className="text-sm text-slate-500 mt-2">Contract: {selectedCampaign.address}</div>
                    </div>
                    <div className="bg-slate-950 p-6 rounded-xl border border-slate-800/50">
                      <h3 className="font-semibold mb-2">About this campaign</h3>
                      <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">{selectedCampaign.description}</p>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-4 text-xl border-b border-slate-800 pb-2">Milestones ({selectedCampaign.milisecondsCount.toString()})</h3>
                      <div className="space-y-4">
                        {campaignMilestones.length === 0 ? (
                          <div className="p-4 border border-slate-800 rounded-xl text-center">
                            <span className="text-slate-400 italic">{selectedCampaign.milisecondsCount.toString() === '0' ? 'No milestones defined yet.' : 'Loading milestones...'}</span>
                          </div>
                        ) : campaignMilestones.map((m, idx) => (
                          <div key={idx} className="p-6 border border-slate-800 rounded-xl bg-slate-950 space-y-3">
                            <div>
                              <div className="font-semibold text-slate-100">#{idx + 1}: {m.description}</div>
                              <div className="text-slate-400 text-sm mt-1">Amount: {formatEther(m.amount)} ETH</div>
                              <div className={`text-xs mt-1 font-medium ${m.completed ? 'text-emerald-400' : 'text-yellow-400'}`}>
                                {m.completed ? '✅ Completed & Released' : '⏳ Pending Proof'}
                              </div>
                              {m.proofHash && <div className="text-xs text-slate-500 mt-1 break-all">Proof: {m.proofHash}</div>}
                            </div>
                            {address && address.toLowerCase() === selectedCampaign.owner.toLowerCase() && !m.completed && (
                              <div className="pt-3 border-t border-slate-800 space-y-3">
                                <div>
                                  <label className="text-xs font-medium text-slate-400 mb-1 block">Select Proof Document</label>
                                  <input type="file" accept="image/*,application/pdf,.doc,.docx" onChange={e => setProofFile(e.target.files[0])} className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-slate-200 file:cursor-pointer hover:file:bg-slate-700 w-full" />
                                  {proofFile && <p className="text-xs text-emerald-400 mt-1">✓ Selected: {proofFile.name}</p>}
                                </div>
                                <button onClick={() => handleUploadProofAndRelease(idx)} disabled={isHandlingMilestone || !proofFile} className="w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm text-white font-medium transition-colors flex items-center justify-center gap-2">
                                  {isHandlingMilestone ? 'Processing...' : '📤 Upload Proof & Release Funds'}
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    {address && address.toLowerCase() === selectedCampaign.owner.toLowerCase() && selectedCampaign.isActive && (
                      <div className="mt-8 pt-8 border-t border-slate-800 border-dashed">
                        <h3 className="font-semibold mb-4 text-rose-400">Admin: Add New Milestone</h3>
                        <form onSubmit={handleAddMilestone} className="space-y-4 bg-slate-900 border border-slate-800 p-6 rounded-xl">
                          <div>
                            <label className="text-sm font-medium text-slate-300 mb-2 block">Description</label>
                            <input required value={milestoneDesc} onChange={e => setMilestoneDesc(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-50 focus:border-rose-500 outline-none" placeholder="Phase 1: Foundation" />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-slate-300 mb-2 block">Amount needed (ETH)</label>
                            <input required type="number" step="0.01" min="0" value={milestoneAmount} onChange={e => setMilestoneAmount(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-slate-50 focus:border-rose-500 outline-none" placeholder="1.5" />
                          </div>
                          <button type="submit" disabled={isHandlingMilestone} className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors border border-slate-700 w-full">
                            {isHandlingMilestone ? 'Processing...' : 'Add Milestone to Contract'}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-1 space-y-6">
                <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sticky top-24 shadow-2xl shadow-rose-900/5">
                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="text-3xl font-bold text-white flex items-baseline gap-2">
                        {formatEther(selectedCampaign.totalRaised)} <span className="text-lg text-slate-400 font-medium">ETH</span>
                      </div>
                      <div className="text-slate-400">raised of {formatEther(selectedCampaign.goalAmount)} ETH goal</div>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full" style={{ width: `${Math.min((Number(formatEther(selectedCampaign.totalRaised)) / Number(formatEther(selectedCampaign.goalAmount))) * 100, 100)}%` }} />
                    </div>
                  </div>
                  <form onSubmit={handleDonate} className="space-y-4 pt-4 border-t border-slate-800">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">Donation Amount</label>
                      <div className="relative">
                        <input type="number" step="0.001" min="0.001" required value={donationAmount} onChange={e => setDonationAmount(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-12 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none" placeholder="1.00" />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">ETH</div>
                      </div>
                    </div>
                    <button type="submit" disabled={isDonating || !selectedCampaign.isActive || !address} className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-xl shadow-rose-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2">
                      <Heart className="w-4 h-4" />
                      {isDonating ? 'Confirming...' : (address ? 'Donate Now' : 'Connect Wallet')}
                    </button>
                    {!selectedCampaign.isActive && <p className="text-rose-400 text-xs text-center mt-2">This campaign is no longer accepting donations.</p>}
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            <h2 className="text-3xl font-bold mb-6">Your Dashboard</h2>
            {loadingDashboard ? (
              <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-4 border-rose-500 border-t-transparent rounded-full"></div></div>
            ) : !address ? (
              <div className="text-center py-12 text-slate-400 border border-slate-800 rounded-2xl border-dashed"><p>Please connect your wallet to view your dashboard.</p></div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center mb-2 text-rose-400"><Heart className="w-6 h-6" /></div>
                    <div className="text-3xl font-bold">{formatEther(dashboardData.totalDonated)} ETH</div>
                    <div className="text-sm text-slate-400">Total Donated</div>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-2 text-blue-400"><Landmark className="w-6 h-6" /></div>
                    <div className="text-3xl font-bold">{dashboardData.supportedCount}</div>
                    <div className="text-sm text-slate-400">Campaigns Supported</div>
                  </div>
                  <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2 text-emerald-400"><LayoutDashboard className="w-6 h-6" /></div>
                    <div className="text-3xl font-bold">{dashboardData.myCampaigns.length}</div>
                    <div className="text-sm text-slate-400">Your Campaigns</div>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden mt-8">
                  <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50"><h3 className="font-semibold text-lg">Your Active Campaigns</h3></div>
                  <div className="divide-y divide-slate-800">
                    {dashboardData.myCampaigns.length === 0 ? (
                      <div className="px-6 py-8 text-center text-slate-400">You haven't created any campaigns yet.</div>
                    ) : dashboardData.myCampaigns.map((camp) => (
                      <div key={camp.address} onClick={() => viewCampaign(camp)} className="px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0"><Landmark className="w-4 h-4 text-slate-400" /></div>
                          <div>
                            <div className="font-medium">{camp.title}</div>
                            <div className="text-sm text-slate-500">{camp.isActive ? 'Active' : 'Completed'}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-emerald-400 font-medium">{formatEther(camp.totalRaised)} / {formatEther(camp.goalAmount)} ETH</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

      </main>
    </div>
  )
}

export default App
