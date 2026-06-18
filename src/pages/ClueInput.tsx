import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Link2,
  Hash,
  Clock,
  Zap,
  History,
  ChevronRight,
  Loader2,
  Calendar,
  TrendingUp,
  Globe,
  Users,
  MessageSquare,
} from 'lucide-react';
import { useTraceStore } from '@/store/useTraceStore';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/formatters';

type InputMode = 'title' | 'url' | 'keyword';

const timeRanges = [
  { label: '24小时', hours: 24 },
  { label: '7天', hours: 168 },
  { label: '30天', hours: 720 },
];

export default function ClueInput() {
  const navigate = useNavigate();
  const { clueHistory, startTracking, isTracking } = useTraceStore();
  
  const [inputMode, setInputMode] = useState<InputMode>('title');
  const [inputValue, setInputValue] = useState('');
  const [selectedRange, setSelectedRange] = useState(168);
  
  const modeConfig = {
    title: { icon: Search, placeholder: '请输入新闻标题...', label: '标题' },
    url: { icon: Link2, placeholder: '请粘贴原文链接...', label: '链接' },
    keyword: { icon: Hash, placeholder: '请输入关键词...', label: '关键词' },
  };
  
  const handleSubmit = async () => {
    if (!inputValue.trim() || isTracking) return;
    
    const now = new Date();
    const endTime = now.toISOString();
    const startTime = new Date(now.getTime() - selectedRange * 3600000).toISOString();
    
    await startTracking({
      title: inputMode === 'title' ? inputValue : undefined,
      url: inputMode === 'url' ? inputValue : undefined,
      keyword: inputMode === 'keyword' ? inputValue : undefined,
      startTime,
      endTime,
    });
    
    navigate('/trace');
  };
  
  const handleHistoryClick = (clueId: string) => {
    console.log('查看历史线索:', clueId);
    navigate('/trace');
  };

  const stats = [
    { icon: Globe, label: '覆盖媒体', value: '2,400+', color: 'text-local' },
    { icon: TrendingUp, label: '追踪效率', value: '98.5%', color: 'text-selfmedia' },
    { icon: Users, label: '覆盖账号', value: '15,000+', color: 'text-commercial' },
    { icon: MessageSquare, label: '日均信息', value: '50万+', color: 'text-central' },
  ];
  
  return (
    <div className="min-h-full p-8">
      <div className="max-w-5xl mx-auto">
        <div className="slide-up">
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl font-bold text-white mb-4">
              <span className="bg-gradient-to-r from-central-light via-white to-local-light bg-clip-text text-transparent">
                传播链路追踪
              </span>
            </h1>
            <p className="text-white/50 text-lg">
              快速定位新闻源头，看清传播路径，把握舆论走向
            </p>
          </div>
          
          <div className="grid grid-cols-4 gap-4 mb-12 fade-in delay-100">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  'glass-card rounded-xl p-5 transition-all duration-300',
                  'hover:border-white/10 hover:shadow-lg hover:-translate-y-1'
                )}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center mb-3',
                  stat.color === 'text-local' && 'bg-local/20',
                  stat.color === 'text-selfmedia' && 'bg-selfmedia/20',
                  stat.color === 'text-commercial' && 'bg-commercial/20',
                  stat.color === 'text-central' && 'bg-central/20',
                )}>
                  <stat.icon className={cn('w-5 h-5', stat.color)} />
                </div>
                <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-white/40">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-card rounded-2xl p-8 mb-8 slide-up delay-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-central to-central-dark flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">发起追踪</h2>
              <p className="text-sm text-white/40">输入线索信息，快速生成传播链路</p>
            </div>
          </div>
          
          <div className="flex gap-2 mb-6">
            {(['title', 'url', 'keyword'] as InputMode[]).map((mode) => {
              const Icon = modeConfig[mode].icon;
              return (
                <button
                  key={mode}
                  onClick={() => setInputMode(mode)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    inputMode === mode
                      ? 'bg-central/20 text-central-light border border-central/30'
                      : 'bg-white/5 text-white/60 border border-transparent hover:bg-white/10 hover:text-white/80'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {modeConfig[mode].label}
                </button>
              );
            })}
          </div>
          
          <div className="relative mb-6">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
              {(() => {
                const Icon = modeConfig[inputMode].icon;
                return <Icon className="w-5 h-5" />;
              })()}
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder={modeConfig[inputMode].placeholder}
              className="w-full pl-12 pr-32 py-4 bg-navy-900/50 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-central/50 focus:ring-2 focus:ring-central/20 transition-all duration-200 text-base"
            />
            <button
              onClick={handleSubmit}
              disabled={!inputValue.trim() || isTracking}
              className={cn(
                'absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-200 flex items-center gap-2',
                inputValue.trim() && !isTracking
                  ? 'bg-gradient-to-r from-central to-central-dark text-white hover:shadow-glow-red hover:-translate-y-0.5'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              )}
            >
              {isTracking ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  追踪中...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  立即追踪
                </>
              )}
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-white/40">
              <Clock className="w-4 h-4" />
              <span className="text-sm">监测时间段:</span>
            </div>
            <div className="flex gap-2">
              {timeRanges.map((range) => (
                <button
                  key={range.label}
                  onClick={() => setSelectedRange(range.hours)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    selectedRange === range.hours
                      ? 'bg-local/20 text-local-light border border-local/30'
                      : 'bg-white/5 text-white/50 border border-transparent hover:bg-white/10 hover:text-white/70'
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-white/30 ml-4">
              <Calendar className="w-4 h-4" />
              <span className="text-xs">自定义时间段</span>
            </div>
          </div>
        </div>
        
        <div className="slide-up delay-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-white/40" />
              <h3 className="text-lg font-bold text-white">历史追踪</h3>
            </div>
            <span className="text-sm text-white/30">共 {clueHistory.length} 条记录</span>
          </div>
          
          <div className="space-y-3">
            {clueHistory.map((clue, index) => (
              <div
                key={clue.id}
                onClick={() => handleHistoryClick(clue.id)}
                className={cn(
                  'glass-card rounded-xl p-5 cursor-pointer transition-all duration-300',
                  'hover:border-white/10 hover:shadow-lg group fade-in'
                )}
                style={{ animationDelay: `${index * 100 + 400}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center',
                      clue.status === 'completed' ? 'bg-selfmedia/20' : 'bg-commercial/20'
                    )}>
                      {clue.status === 'completed' ? (
                        <TrendingUp className={cn('w-6 h-6', 'text-selfmedia-light')} />
                      ) : (
                        <Loader2 className={cn('w-6 h-6 animate-spin', 'text-commercial-light')} />
                      )}
                    </div>
                    <div>
                      <h4 className="text-white font-medium text-base group-hover:text-central-light transition-colors">
                        {clue.title}
                      </h4>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-white/40 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(clue.createdAt)}
                        </span>
                        <span className="text-xs text-white/40">
                          监测节点: <span className="text-white/60">{clue.nodeCount || 0} 个</span>
                        </span>
                        {clue.keyword && (
                          <span className="text-xs px-2 py-0.5 rounded bg-white/5 text-white/40">
                            #{clue.keyword}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      'text-xs px-3 py-1 rounded-full',
                      clue.status === 'completed'
                        ? 'bg-selfmedia/10 text-selfmedia-light'
                        : 'bg-commercial/10 text-commercial-light'
                    )}>
                      {clue.status === 'completed' ? '追踪完成' : '追踪中'}
                    </span>
                    <ChevronRight className="w-5 h-5 text-white/30 group-hover:text-white/60 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
