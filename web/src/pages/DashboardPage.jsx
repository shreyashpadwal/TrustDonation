import { Heart, Landmark, LayoutDashboard } from 'lucide-react';
import { formatEther } from 'ethers';

export default function DashboardPage({ dashboardData, loadingDashboard, address, onViewCampaign }) {
  const stats = [
    {
      icon: <Heart className="w-6 h-6" />,
      value: `${formatEther(dashboardData.totalDonated)} ETH`,
      label: 'Total Donated',
      color: 'rose',
    },
    {
      icon: <Landmark className="w-6 h-6" />,
      value: dashboardData.supportedCount,
      label: 'Campaigns Supported',
      color: 'blue',
    },
    {
      icon: <LayoutDashboard className="w-6 h-6" />,
      value: dashboardData.myCampaigns.length,
      label: 'Your Campaigns',
      color: 'emerald',
    },
  ];

  const colorMap = {
    rose: { bg: 'bg-rose-500/10', text: 'text-rose-400' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold">Your Dashboard</h2>
        <p className="text-slate-400 text-sm mt-1">Track your donations and campaigns</p>
      </div>

      {loadingDashboard ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="animate-spin h-10 w-10 border-4 border-rose-500 border-t-transparent rounded-full" />
          <span className="text-slate-400 text-sm">Loading your data...</span>
        </div>
      ) : !address ? (
        <div className="text-center py-16 text-slate-400 border border-slate-800 rounded-2xl border-dashed">
          <div className="text-5xl mb-4">🔗</div>
          <p className="text-lg font-medium text-slate-300">Connect your wallet</p>
          <p className="text-sm mt-1">to view your donation history and campaigns</p>
        </div>
      ) : (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex flex-col items-center text-center space-y-2 hover:border-slate-700 transition-colors">
                <div className={`w-12 h-12 rounded-full ${colorMap[stat.color].bg} flex items-center justify-center mb-2 ${colorMap[stat.color].text}`}>
                  {stat.icon}
                </div>
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Campaign List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50">
              <h3 className="font-semibold text-lg">Your Campaigns</h3>
            </div>
            <div className="divide-y divide-slate-800">
              {dashboardData.myCampaigns.length === 0 ? (
                <div className="px-6 py-10 text-center text-slate-400">
                  <div className="text-4xl mb-3">🏗️</div>
                  <p>You haven't created any campaigns yet.</p>
                </div>
              ) : dashboardData.myCampaigns.map((camp) => (
                <div
                  key={camp.address}
                  onClick={() => onViewCampaign(camp)}
                  className="px-6 py-4 flex items-center justify-between hover:bg-slate-800/50 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 group-hover:bg-rose-500/10 transition-colors">
                      <Landmark className="w-4 h-4 text-slate-400 group-hover:text-rose-400 transition-colors" />
                    </div>
                    <div>
                      <div className="font-medium group-hover:text-rose-400 transition-colors">{camp.title}</div>
                      <div className="text-sm text-slate-500">{camp.isActive ? '● Active' : '○ Completed'}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 font-medium">
                      {formatEther(camp.totalRaised)} / {formatEther(camp.goalAmount)} ETH
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
