import { NavLink } from 'react-router-dom';
import { Search, Network, FileText, Radio } from 'lucide-react';
import { cn } from '@/utils/formatters';

const navItems = [
  { path: '/', label: '线索录入', icon: Search, end: true },
  { path: '/trace', label: '链路地图', icon: Network },
  { path: '/notes', label: '处置备注', icon: FileText },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-full bg-navy-950/80 backdrop-blur-xl border-r border-white/5 flex flex-col">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-central to-central-dark flex items-center justify-center shadow-glow-red">
            <Radio className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-white">舆情追踪</h1>
            <p className="text-xs text-white/40">传播链路看板</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                'hover:bg-white/5',
                isActive
                  ? 'bg-gradient-to-r from-central/20 to-transparent text-central-light border-l-2 border-central'
                  : 'text-white/60 hover:text-white/90'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-white/5">
        <div className="glass-card rounded-lg p-4">
          <p className="text-xs text-white/40 mb-2">当前追踪</p>
          <p className="text-sm text-white/80 font-medium truncate">
            某市发布新一轮经济刺激政策
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">追踪中</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
