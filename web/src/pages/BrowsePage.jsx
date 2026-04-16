import CampaignCard from '../components/CampaignCard';

export default function BrowsePage({ campaigns, loading, onRefresh, onViewCampaign, onCreateClick }) {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold">Active Campaigns</h2>
          <p className="text-slate-400 text-sm mt-1">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} on the network</p>
        </div>
        <button onClick={onRefresh} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm border border-slate-700 transition-colors active:scale-95">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="animate-spin h-10 w-10 border-4 border-rose-500 border-t-transparent rounded-full" />
          <span className="text-slate-400 text-sm">Loading campaigns from blockchain...</span>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-16 text-slate-400 border border-slate-800 rounded-2xl border-dashed">
          <div className="text-5xl mb-4">📭</div>
          <p className="text-lg font-medium text-slate-300">No campaigns found on the network</p>
          <p className="text-sm mt-1">Be the first to make a difference!</p>
          <button onClick={onCreateClick} className="mt-6 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 rounded-xl text-white font-medium transition-all active:scale-95 shadow-lg shadow-rose-500/20">
            Create the First Campaign
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign, index) => (
            <CampaignCard key={campaign.address} campaign={campaign} index={index} onClick={onViewCampaign} />
          ))}
        </div>
      )}
    </div>
  );
}
