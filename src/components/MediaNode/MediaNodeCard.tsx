import type { MediaNode, MediaType } from '@/types';
import { cn } from '@/utils/formatters';
import { formatNumber } from '@/utils/formatters';

interface MediaNodeCardProps {
  node: MediaNode;
  isSelected: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
}

const typeConfig: Record<MediaType, {
  bg: string;
  border: string;
  glow: string;
  textColor: string;
  dot: string;
}> = {
  central: {
    bg: 'bg-central/10',
    border: 'border-central/40',
    glow: 'shadow-glow-red',
    textColor: 'text-central-light',
    dot: 'bg-central',
  },
  local: {
    bg: 'bg-local/10',
    border: 'border-local/40',
    glow: 'shadow-glow-blue',
    textColor: 'text-local-light',
    dot: 'bg-local',
  },
  commercial: {
    bg: 'bg-commercial/10',
    border: 'border-commercial/40',
    glow: 'shadow-glow-orange',
    textColor: 'text-commercial-light',
    dot: 'bg-commercial',
  },
  selfmedia: {
    bg: 'bg-selfmedia/10',
    border: 'border-selfmedia/40',
    glow: 'shadow-glow-green',
    textColor: 'text-selfmedia-light',
    dot: 'bg-selfmedia',
  },
};

export default function MediaNodeCard({
  node,
  isSelected,
  isHighlighted,
  onClick,
  style,
}: MediaNodeCardProps) {
  const config = typeConfig[node.type];
  
  return (
    <div
      onClick={onClick}
      style={style}
      className={cn(
        'relative w-56 rounded-xl cursor-pointer transition-all duration-300',
        'hover:scale-105',
        isSelected && 'scale-105 z-10',
        !isHighlighted && !isSelected && 'opacity-40'
      )}
    >
      <div className={cn(
        'p-4 rounded-xl backdrop-blur-sm border transition-all duration-300',
        config.bg,
        isSelected ? `border-2 ${config.border} ${config.glow}` : 'border-white/10 hover:border-white/30'
      )}>
        <div className="flex items-center gap-3 mb-3">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm',
            `bg-white/10 ${config.textColor}`
          )}>
            {node.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-medium text-sm truncate">{node.name}</h4>
            <div className="flex items-center gap-1.5">
              <span className={cn('w-2 h-2 rounded-full', config.dot)} />
              <span className={cn('text-xs', config.textColor)}>
                {node.type === 'central' && '央媒'}
                {node.type === 'local' && '地方媒体'}
                {node.type === 'commercial' && '商业平台'}
                {node.type === 'selfmedia' && '自媒体'}
              </span>
            </div>
          </div>
        </div>
        
        <p className="text-white/70 text-xs line-clamp-2 mb-3 leading-relaxed">
          {node.title}
        </p>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/40">阅读</span>
          <span className={cn('font-medium', config.textColor)}>
            {formatNumber(node.viewCount)}
          </span>
        </div>
      </div>
      
      {isSelected && (
        <div className={cn(
          'absolute -inset-1 rounded-xl -z-10 blur-md opacity-50',
          config.dot
        )} />
      )}
    </div>
  );
}
