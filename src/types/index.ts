export type MediaType = 'central' | 'local' | 'commercial' | 'selfmedia';

export type NoteStatus = 'pending' | 'contacted' | 'misquote' | 'resolved';

export interface MediaNode {
  id: string;
  name: string;
  type: MediaType;
  title: string;
  originalTitle?: string;
  url: string;
  publishTime: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  sourceRetained: boolean;
  titleRewrite: 'none' | 'minor' | 'major' | 'complete';
  parentIds: string[];
  childIds: string[];
  level: number;
  region?: string;
}

export interface Clue {
  id: string;
  title: string;
  url?: string;
  keyword?: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  status: 'tracking' | 'completed' | 'failed';
  nodeCount?: number;
}

export interface Note {
  id: string;
  nodeId: string;
  nodeName: string;
  status: NoteStatus;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface TraceState {
  currentClue: Clue | null;
  mediaNodes: MediaNode[];
  notes: Note[];
  selectedNodeId: string | null;
  filterTypes: MediaType[];
  clueHistory: Clue[];
}

export const mediaTypeLabels: Record<MediaType, string> = {
  central: '央媒',
  local: '地方媒体',
  commercial: '商业平台',
  selfmedia: '自媒体',
};

export const noteStatusLabels: Record<NoteStatus, string> = {
  pending: '需回应',
  contacted: '已沟通',
  misquote: '误引源头',
  resolved: '已处置',
};

export const titleRewriteLabels: Record<string, string> = {
  none: '未改写',
  minor: '轻微调整',
  major: '大幅改写',
  complete: '完全改写',
};
