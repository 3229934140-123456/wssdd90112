import { useMemo, useState, useEffect, useRef } from 'react';
import {
  Network,
  Filter,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
  TrendingUp,
  Clock,
  Layers,
} from 'lucide-react';
import { useTraceStore } from '@/store/useTraceStore';
import { mediaTypeLabels } from '@/types';
import type { MediaType, MediaNode } from '@/types';
import { cn, formatTime, formatDate, formatNumber } from '@/utils/formatters';
import MediaNodeCard from '@/components/MediaNode/MediaNodeCard';
import NodeDetailPanel from '@/components/NodeDetail/NodeDetailPanel';

const typeColors: Record<MediaType, string> = {
  central: '#E63946',
  local: '#457B9D',
  commercial: '#F4A261',
  selfmedia: '#2A9D8F',
};

export default function TraceMap() {
  const {
    currentClue,
    mediaNodes,
    selectedNodeId,
    filterTypes,
    toggleFilterType,
    setSelectedNodeId,
    getFilteredNodes,
    getNodeById,
  } = useTraceStore();
  
  const [zoom, setZoom] = useState(1);
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(new Set());
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const filteredNodes = useMemo(() => getFilteredNodes(), [getFilteredNodes]);
  const selectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;
  
  const nodesByLevel = useMemo(() => {
    const levels: MediaNode[][] = [];
    filteredNodes.forEach(node => {
      if (!levels[node.level]) levels[node.level] = [];
      levels[node.level].push(node);
    });
    levels.forEach(levelNodes => {
      levelNodes.sort((a, b) => new Date(a.publishTime).getTime() - new Date(b.publishTime).getTime());
    });
    return levels;
  }, [filteredNodes]);
  
  const timeRange = useMemo(() => {
    if (filteredNodes.length === 0) return { min: 0, max: 0 };
    const times = filteredNodes.map(n => new Date(n.publishTime).getTime());
    return {
      min: Math.min(...times),
      max: Math.max(...times),
    };
  }, [filteredNodes]);
  
  const stats = useMemo(() => {
    const totalViews = filteredNodes.reduce((sum, n) => sum + n.viewCount, 0);
    const typeCount = filteredNodes.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { totalViews, typeCount, total: filteredNodes.length };
  }, [filteredNodes]);
  
  useEffect(() => {
    if (!selectedNodeId) {
      setHighlightedIds(new Set(filteredNodes.map(n => n.id)));
      return;
    }
    
    const highlighted = new Set<string>();
    const selected = getNodeById(selectedNodeId);
    if (selected) {
      highlighted.add(selectedNodeId);
      selected.parentIds.forEach(id => highlighted.add(id));
      selected.childIds.forEach(id => highlighted.add(id));
    }
    setHighlightedIds(highlighted);
  }, [selectedNodeId, filteredNodes, getNodeById]);
  
  const handleNodeClick = (nodeId: string) => {
    setSelectedNodeId(selectedNodeId === nodeId ? null : nodeId);
  };
  
  const getNodeX = (node: MediaNode) => {
    if (timeRange.max === timeRange.min) return 50;
    const t = (new Date(node.publishTime).getTime() - timeRange.min) / (timeRange.max - timeRange.min);
    return 5 + t * 90;
  };
  
  const timeMarkers = useMemo(() => {
    const markers: { time: string; label: string }[] = [];
    if (timeRange.min === 0) return markers;
    
    const range = timeRange.max - timeRange.min;
    const step = range / 5;
    
    for (let i = 0; i <= 5; i++) {
      const time = timeRange.min + step * i;
      const date = new Date(time);
      markers.push({
        time: date.toISOString(),
        label: `${formatDate(date.toISOString())} ${formatTime(date.toISOString())}`,
      });
    }
    return markers;
  }, [timeRange]);
  
  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 p-6 border-b border-white/5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-local to-local-dark flex items-center justify-center">
                <Network className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-white">
                  {currentClue?.title || '传播链路地图'}
                </h1>
                <p className="text-sm text-white/40">
                  共发现 {stats.total} 个传播节点 · 总阅读量 {formatNumber(stats.totalViews)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(z => Math.min(z + 0.1, 2))}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
            <button
              onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors">
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/40">媒体类型:</span>
            </div>
            {(Object.keys(mediaTypeLabels) as MediaType[]).map((type) => (
              <button
                key={type}
                onClick={() => toggleFilterType(type)}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                  filterTypes.includes(type)
                    ? 'bg-white/10 text-white'
                    : 'bg-transparent text-white/30 hover:text-white/50'
                )}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: typeColors[type] }}
                />
                {mediaTypeLabels[type]}
                <span className="text-xs opacity-60">
                  {stats.typeCount[type] || 0}
                </span>
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2 text-white/40">
            <Layers className="w-4 h-4" />
            <span className="text-sm">共 {nodesByLevel.length} 级传播</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        <div
          ref={canvasRef}
          className="flex-1 relative overflow-auto p-6"
        >
          <div
            className="relative min-w-[1200px]"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
              minHeight: `${nodesByLevel.length * 180 + 100}px`,
            }}
          >
            <div className="absolute left-0 right-0 bottom-0 h-12 flex items-end justify-between px-12 border-t border-white/10">
              {timeMarkers.map((marker, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="w-px h-3 bg-white/20 -mt-3" />
                  <span className="text-xs text-white/30 mt-1">{marker.label}</span>
                </div>
              ))}
            </div>
            
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ paddingBottom: '48px' }}>
              {filteredNodes.map(node => {
                const parentNodes = node.parentIds
                  .map(id => filteredNodes.find(n => n.id === id))
                  .filter(Boolean) as MediaNode[];
                
                return parentNodes.map(parent => {
                  const x1 = getNodeX(parent) + 3;
                  const y1 = parent.level * 180 + 90;
                  const x2 = getNodeX(node) + 3;
                  const y2 = node.level * 180 + 90;
                  
                  const midY = (y1 + y2) / 2;
                  const path = `M ${x1}% ${y1} C ${x1}% ${midY}, ${x2}% ${midY}, ${x2}% ${y2}`;
                  
                  const isHighlighted = highlightedIds.has(node.id) && highlightedIds.has(parent.id);
                  
                  return (
                    <path
                      key={`${parent.id}-${node.id}`}
                      d={path}
                      fill="none"
                      stroke={typeColors[parent.type]}
                      strokeWidth={isHighlighted ? 2 : 1}
                      opacity={isHighlighted ? 0.6 : 0.2}
                      strokeDasharray={node.sourceRetained ? 'none' : '4 4'}
                      className="transition-all duration-300"
                    />
                  );
                });
              })}
            </svg>
            
            {nodesByLevel.map((levelNodes, levelIndex) => (
              <div
                key={levelIndex}
                className="absolute left-0 right-0"
                style={{ top: `${levelIndex * 180 + 20}px` }}
              >
                <div className="absolute left-2 top-1/2 -translate-y-1/2 flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                    <span className="text-xs font-bold text-white/50">{levelIndex + 1}</span>
                  </div>
                  <span className="text-xs text-white/30 mt-1">
                    {levelIndex === 0 ? '首发' : `第${levelIndex + 1}级`}
                  </span>
                </div>
                
                {levelNodes.map(node => {
                  const isSelected = selectedNodeId === node.id;
                  const isHighlighted = highlightedIds.has(node.id);
                  
                  return (
                    <div
                      key={node.id}
                      className="absolute"
                      style={{
                        left: `${getNodeX(node)}%`,
                        transform: 'translateX(-50%)',
                      }}
                    >
                      <MediaNodeCard
                        node={node}
                        isSelected={isSelected}
                        isHighlighted={isHighlighted}
                        onClick={() => handleNodeClick(node.id)}
                      />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        
        {selectedNode && (
          <NodeDetailPanel
            node={selectedNode}
            onClose={() => setSelectedNodeId(null)}
          />
        )}
      </div>
      
      <div className="flex-shrink-0 px-6 py-3 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-selfmedia-light" />
            <span className="text-xs text-white/50">传播速度: 快</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-local-light" />
            <span className="text-xs text-white/50">首发时间: {filteredNodes.length > 0 ? formatTime(filteredNodes[0]?.publishTime) : '--'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-white/30" />
          <span className="text-xs text-white/30">虚线表示未保留原始来源</span>
        </div>
      </div>
    </div>
  );
}
