import { PlusCircle } from 'lucide-react';

export default function CreatePage({ newCampaign, setNewCampaign, onSubmit, isCreating, address }) {
  return (
    <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="p-8 border-b border-slate-800 bg-gradient-to-br from-rose-950/30 via-slate-900 to-slate-900 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center mb-4 text-rose-400">
            <PlusCircle className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold">Create a Campaign</h2>
          <p className="text-slate-400 mt-2 max-w-md">Start a transparent, verifiable fundraiser recorded on the blockchain.</p>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Campaign Title</label>
            <input
              required
              value={newCampaign.title}
              onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none placeholder:text-slate-600"
              placeholder="e.g., Clean Water Initiative"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Description</label>
            <textarea
              required
              rows="4"
              value={newCampaign.description}
              onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none resize-none placeholder:text-slate-600"
              placeholder="Detail your cause, goals, and how funds will be used..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Funding Goal (ETH)</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              value={newCampaign.goal}
              onChange={(e) => setNewCampaign({ ...newCampaign, goal: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-50 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all outline-none placeholder:text-slate-600"
              placeholder="0.00"
            />
          </div>

          <button
            type="submit"
            disabled={isCreating || !address}
            className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold transition-all shadow-xl shadow-rose-500/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCreating ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                Deploying to Blockchain...
              </span>
            ) : address ? (
              '🚀 Launch Campaign'
            ) : (
              'Connect Wallet to Launch'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
