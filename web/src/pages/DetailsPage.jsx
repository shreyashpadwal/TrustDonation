import { Heart } from 'lucide-react';
import { formatEther } from 'ethers';
import ProgressBar from '../components/ProgressBar';
import QuickAmountButtons from '../components/QuickAmountButtons';

export default function DetailsPage({
  campaign,
  milestones,
  address,
  donationAmount,
  setDonationAmount,
  isDonating,
  onDonate,
  milestoneDesc,
  setMilestoneDesc,
  milestoneAmount,
  setMilestoneAmount,
  isHandlingMilestone,
  onAddMilestone,
  proofFile,
  setProofFile,
  onUploadProofAndRelease,
  onBack,
}) {
  const raised = Number(formatEther(campaign.totalRaised));
  const goal = Number(formatEther(campaign.goalAmount));
  const percent = goal > 0 ? Math.min((raised / goal) * 100, 100) : 0;
  const isOwner = address && address.toLowerCase() === campaign.owner.toLowerCase();

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <button onClick={onBack} className="text-slate-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
        &larr; Back to Campaigns
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Campaign Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
            {/* Gradient Hero */}
            <div className="h-56 bg-gradient-to-br from-rose-900/30 via-violet-900/20 to-slate-900 flex items-center justify-center relative overflow-hidden">
              <span className="text-4xl font-bold text-white/80 drop-shadow-2xl">{campaign.title}</span>
              <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-white/5" />
              <div className="absolute -top-6 -left-6 w-20 h-20 rounded-full bg-white/5" />
            </div>

            <div className="p-8 space-y-6">
              {/* Status + Title */}
              <div>
                <div className="flex items-center gap-2 text-rose-400 text-sm font-medium mb-2">
                  <span className={`w-2 h-2 rounded-full ${campaign.isActive ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
                  {campaign.isActive ? 'Active Fundraiser' : 'Completed'}
                </div>
                <h1 className="text-3xl font-bold">{campaign.title}</h1>
                <div className="text-sm text-slate-500 mt-2 font-mono">
                  Contract: {campaign.address.substring(0, 10)}...{campaign.address.substring(campaign.address.length - 8)}
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-950 p-6 rounded-xl border border-slate-800/50">
                <h3 className="font-semibold mb-2">About this campaign</h3>
                <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">{campaign.description}</p>
              </div>

              {/* Milestones */}
              <div>
                <h3 className="font-semibold mb-4 text-xl border-b border-slate-800 pb-2">
                  Milestones ({campaign.milestonesCount?.toString() || '0'})
                </h3>
                <div className="space-y-4">
                  {milestones.length === 0 ? (
                    <div className="p-6 border border-slate-800 rounded-xl text-center border-dashed">
                      <div className="text-3xl mb-2">📋</div>
                      <span className="text-slate-400">
                        {(campaign.milestonesCount?.toString() || '0') === '0' ? 'No milestones defined yet.' : 'Loading milestones...'}
                      </span>
                    </div>
                  ) : milestones.map((m, idx) => (
                    <div key={idx} className="p-6 border border-slate-800 rounded-xl bg-slate-950 space-y-3">
                      <div>
                        <div className="font-semibold text-slate-100">#{idx + 1}: {m.description}</div>
                        <div className="text-slate-400 text-sm mt-1">Amount: {formatEther(m.amount)} ETH</div>
                        <div className={`text-xs mt-1 font-medium ${m.completed ? 'text-emerald-400' : 'text-yellow-400'}`}>
                          {m.completed ? '✅ Completed & Released' : '⏳ Pending Proof'}
                        </div>
                        {m.proofHash && (
                          <div className="text-xs text-slate-500 mt-1 break-all font-mono">Proof: {m.proofHash}</div>
                        )}
                      </div>

                      {/* Owner proof upload */}
                      {isOwner && !m.completed && (
                        <div className="pt-3 border-t border-slate-800 space-y-3">
                          <div>
                            <label className="text-xs font-medium text-slate-400 mb-1 block">Select Proof Document</label>
                            <input
                              type="file"
                              accept="image/*,application/pdf,.doc,.docx"
                              onChange={(e) => setProofFile(e.target.files[0])}
                              className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-slate-200 file:cursor-pointer hover:file:bg-slate-700 w-full"
                            />
                            {proofFile && <p className="text-xs text-emerald-400 mt-1">✓ Selected: {proofFile.name}</p>}
                          </div>
                          <button
                            onClick={() => onUploadProofAndRelease(idx)}
                            disabled={isHandlingMilestone || !proofFile}
                            className="w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm text-white font-medium transition-colors flex items-center justify-center gap-2"
                          >
                            {isHandlingMilestone ? (
                              <><span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full" /> Processing...</>
                            ) : '📤 Upload Proof & Release Funds'}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Owner: Add Milestone */}
              {isOwner && campaign.isActive && (
                <div className="mt-8 pt-8 border-t border-slate-800 border-dashed">
                  <h3 className="font-semibold mb-4 text-rose-400">🔧 Admin: Add New Milestone</h3>
                  <form onSubmit={onAddMilestone} className="space-y-4 bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">Description</label>
                      <input
                        required
                        value={milestoneDesc}
                        onChange={(e) => setMilestoneDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-50 focus:border-rose-500 outline-none"
                        placeholder="Phase 1: Foundation"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-2 block">Amount needed (ETH)</label>
                      <input
                        required
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={milestoneAmount}
                        onChange={(e) => setMilestoneAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-slate-50 focus:border-rose-500 outline-none"
                        placeholder="1.5"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isHandlingMilestone}
                      className="px-6 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors border border-slate-700 w-full disabled:opacity-50"
                    >
                      {isHandlingMilestone ? 'Processing...' : 'Add Milestone to Contract'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Donation Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 sticky top-24 shadow-2xl shadow-rose-900/5">
            <div className="space-y-4 mb-6">
              <div>
                <div className="text-3xl font-bold text-white flex items-baseline gap-2">
                  {raised.toFixed(4)} <span className="text-lg text-slate-400 font-medium">ETH</span>
                </div>
                <div className="text-slate-400">raised of {goal.toFixed(2)} ETH goal</div>
              </div>
              <ProgressBar percent={percent} showLabel size="lg" />
            </div>

            <form onSubmit={onDonate} className="space-y-4 pt-4 border-t border-slate-800">
              <div>
                <label className="text-sm font-medium text-slate-300 mb-2 block">Donation Amount</label>
                <QuickAmountButtons onSelect={setDonationAmount} disabled={isDonating || !campaign.isActive} />
                <div className="relative mt-3">
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-14 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none"
                    placeholder="Custom amount"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">ETH</div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isDonating || !campaign.isActive || !address}
                className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-xl shadow-rose-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
              >
                <Heart className="w-4 h-4" />
                {isDonating ? (
                  <><span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> Confirming...</>
                ) : address ? 'Donate Now' : 'Connect Wallet'}
              </button>

              {!campaign.isActive && (
                <p className="text-rose-400 text-xs text-center mt-2">This campaign is no longer accepting donations.</p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
