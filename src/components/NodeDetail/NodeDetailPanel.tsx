import { X, Eye, ThumbsUp, MessageCircle, Share2, Clock, MapPin, Link, ArrowRight, ArrowLeft, Check, X as XIcon } from 'lucide-react';
import type { MediaNode } from '@/types';
import { mediaTypeLabels, titleRewriteLabels } from '@/types';
import { formatNumber, formatDateTime, cn } from '@/utils/formatters';
import { useTraceStore } from '@/store/useTraceStore';

interface NodeDetailPanelProps {
  node: MediaNode;
  onClose: () => void;
}

const typeColors = {
  central: { bg: 'bg-central/20', text: 'text-central-light', border: 'border-central/30', glow: 'shadow-glow-red' },
  local: { bg: 'bg-local/20', text: 'text-local-light', border: 'border-local/30', glow: 'shadow-glow-blue' },
  commercial: { bg: 'bg-commercial/20', text: 'text-commercial-light', border: 'border-commercial/30', glow: 'shadow-glow-orange' },
  selfmedia: { bg: 'bg-selfmedia/20', text: 'text-selfmedia-light', border: 'border-selfmedia/30', glow: 'shadow-glow-green' },
};

export default function NodeDetailPanel({ node, onClose }: NodeDetailPanelProps) {
  const { getNodeById, setSelectedNodeId, getNotesByNodeId } = useTraceStore();
  const colors = typeColors[node.type];
  const notes = getNotesByNodeId(node.id);
  
  const parentNodes = node.parentIds.map(id => getNodeById(id)).filter(Boolean) as MediaNode[];
  const childNodes = node.childIds.map(id => getNodeById(id)).filter(Boolean) as MediaNode[];
  
  const handleNodeClick = (nodeId: string) => {
    setSelectedNodeId(nodeId);
  };

  const stats = [
    { icon: Eye, label: '阅读量', value: formatNumber(node.viewCount) },
    { icon: ThumbsUp, label: '点赞数', value: formatNumber(node.likeCount) },
    { icon: MessageCircle, label: '评论数', value: formatNumber(node.commentCount) },
    { icon: Share2, label: '转发数', value: formatNumber(node.shareCount) },
  ];
  
  return (
    <div className="w-96 h-full bg-navy-950/90 backdrop-blur-xl border-l border-white/5 flex flex-col slide-in-right">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', colors.bg)}>
              <span className="font-bold text-lg" style={{ color: colors.text.includes('text-') ? undefined : 'inherit' }}>
                {node.name.charAt(0)}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">{node.name}</h3>
              <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', colors.bg, colors.text)}>
                {mediaTypeLabels[node.type]}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div>
          <h4 className="text-sm font-medium text-white/60 mb-2">转载标题</h4>
          <p className="text-white font-medium leading-relaxed">{node.title}</p>
        </div>
        
        {node.originalTitle && node.originalTitle !== node.title && (
          <div>
            <h4 className="text-sm font-medium text-white/60 mb-2">原标题</h4>
            <p className="text-white/50 text-sm leading-relaxed">{node.originalTitle}</p>
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white/5 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <stat.icon className="w-4 h-4 text-white/40" />
                <span className="text-xs text-white/40">{stat.label}</span>
              </div>
              <p className="text-white font-bold text-lg">{stat.value}</p>
            </div>
          ))}
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">发布时间</span>
            </div>
            <span className="text-sm text-white/80">{formatDateTime(node.publishTime)}</span>
          </div>
          
          {node.region && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-white/40" />
                <span className="text-sm text-white/60">所在地区</span>
              </div>
              <span className="text-sm text-white/80">{node.region}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link className="w-4 h-4 text-white/40" />
              <span className="text-sm text-white/60">来源保留</span>
            </div>
            <span className={cn('text-sm flex items-center gap-1',
              node.sourceRetained ? 'text-selfmedia-light' : 'text-central-light'
            )}>
              {node.sourceRetained ? (
                <><Check className="w-4 h-4" /> 是</>
              ) : (
                <><XIcon className="w-4 h-4" /> 否</>
              )}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/60">标题改写</span>
            </div>
            <span className="text-sm text-white/80">{titleRewriteLabels[node.titleRewrite]}</span>
          </div>
        </div>
        
        {parentNodes.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-white/60 mb-3 flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              上游传播
            </h4>
            <div className="space-y-2">
              {parentNodes.map((pNode) => {
                const pColors = typeColors[pNode.type];
                return (
                  <div
                    key={pNode.id}
                    onClick={() => handleNodeClick(pNode.id)}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors group"
                  >
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold', pColors.bg)}
                      style={{ color: pColors.text }}
                    >
                      {pNode.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate group-hover:text-local-light transition-colors">
                        {pNode.name}
                      </p>
                      <p className="text-xs text-white/40 truncate">{pNode.title}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {childNodes.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-white/60 mb-3 flex items-center gap-2">
              <ArrowRight className="w-4 h-4" />
              下游传播
            </h4>
            <div className="space-y-2">
              {childNodes.map((cNode) => {
                const cColors = typeColors[cNode.type];
                return (
                  <div
                    key={cNode.id}
                    onClick={() => handleNodeClick(cNode.id)}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-colors group"
                  >
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold', cColors.bg)}
                      style={{ color: cColors.text }}
                    >
                      {cNode.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white font-medium truncate group-hover:text-local-light transition-colors">
                        {cNode.name}
                      </p>
                      <p className="text-xs text-white/40 truncate">{cNode.title}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {notes.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-white/60 mb-3">处置备注</h4>
            <div className="space-y-2">
              {notes.map((note) => (
                <div key={note.id} className="p-3 rounded-lg bg-white/5 border border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn('text-xs px-2 py-0.5 rounded',
                      note.status === 'pending' && 'bg-central/20 text-central-light',
                      note.status === 'contacted' && 'bg-local/20 text-local-light',
                      note.status === 'misquote' && 'bg-commercial/20 text-commercial-light',
                      note.status === 'resolved' && 'bg-selfmedia/20 text-selfmedia-light',
                    )}>
                      {note.status === 'pending' && '需回应'}
                      {note.status === 'contacted' && '已沟通'}
                      {note.status === 'misquote' && '误引源头'}
                      {note.status === 'resolved' && '已处置'}
                    </span>
                  </div>
                  <p className="text-sm text-white/70 leading-relaxed">{note.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
