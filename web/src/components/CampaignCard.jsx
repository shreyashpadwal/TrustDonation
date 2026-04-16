import { formatEther } from 'ethers';
import ProgressBar from './ProgressBar';

const GRADIENTS = [
  'from-rose-900/40 via-slate-900 to-slate-900',
  'from-violet-900/40 via-slate-900 to-slate-900',
  'from-blue-900/40 via-slate-900 to-slate-900',
  'from-emerald-900/40 via-slate-900 to-slate-900',
  'from-amber-900/40 via-slate-900 to-slate-900',
  'from-cyan-900/40 via-slate-900 to-slate-900',
];

export default function CampaignCard({ campaign, index = 0, onClick }) {
  const gradient = GRADIENTS[index % GRADIENTS.length];
  const raised = Number(formatEther(campaign.totalRaised));
  const goal = Number(formatEther(campaign.goalAmount));
  const percent = goal > 0 ? Math.min((raised / goal) * 100, 100) : 0;

  return (
    <div
      onClick={() => onClick(campaign)}
      className="group rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-slate-600 transition-all duration-300 hover:shadow-2xl hover:shadow-rose-900/10 hover:scale-[1.02] cursor-pointer"
    >
      {/* Gradient Header */}
      <div className={`h-44 bg-gradient-to-br ${gradient} relative overflow-hidden flex items-center justify-center p-6 text-center`}>
        <span className="text-slate-400 font-bold text-2xl group-hover:scale-105 transition-transform duration-500 drop-shadow-lg">
          {campaign.title}
        </span>
        <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-xs font-medium text-white border border-white/10">
          {campaign.isActive ? '● Active' : '○ Completed'}
        </div>
        {/* Decorative circles */}
        <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-white/5 group-hover:bg-white/10 transition-colors duration-500" />
        <div className="absolute -top-4 -left-4 w-16 h-16 rounded-full bg-white/5 group-hover:bg-white/8 transition-colors duration-500" />
      </div>

      {/* Card Body */}
      <div className="p-6 space-y-4">
        <h3 className="text-lg font-bold leading-tight group-hover:text-rose-400 transition-colors">
          {campaign.title}
        </h3>
        <p className="text-slate-400 text-sm line-clamp-2">{campaign.description}</p>

        <div className="space-y-2 pt-2">
          <div className="flex justify-between text-sm">
            <span className="text-rose-400 font-medium">{raised.toFixed(2)} ETH raised</span>
            <span className="text-slate-500">{goal.toFixed(2)} ETH goal</span>
          </div>
          <ProgressBar percent={percent} />
        </div>

        <div className="text-xs text-slate-500 pt-2 border-t border-slate-800/50 flex justify-between">
          <span>By: {campaign.owner.substring(0, 6)}...{campaign.owner.substring(campaign.owner.length - 4)}</span>
          <span>{campaign.milestonesCount?.toString() || '0'} Milestones</span>
        </div>
      </div>
    </div>
  );
}
