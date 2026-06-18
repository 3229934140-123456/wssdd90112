import { useState } from 'react';
import {
  FileText,
  Plus,
  Download,
  AlertCircle,
  CheckCircle,
  XCircle,
  MessageSquare,
  Clock,
  Filter,
  Trash2,
  Edit3,
  Save,
  X,
  Printer,
} from 'lucide-react';
import { useTraceStore } from '@/store/useTraceStore';
import type { NoteStatus, MediaNode } from '@/types';
import { noteStatusLabels } from '@/types';
import { formatDateTime, cn, formatNumber } from '@/utils/formatters';

const statusConfig: Record<NoteStatus, {
  icon: typeof AlertCircle;
  bg: string;
  text: string;
  border: string;
}> = {
  pending: { icon: AlertCircle, bg: 'bg-central/10', text: 'text-central-light', border: 'border-central/30' },
  contacted: { icon: MessageSquare, bg: 'bg-local/10', text: 'text-local-light', border: 'border-local/30' },
  misquote: { icon: XCircle, bg: 'bg-commercial/10', text: 'text-commercial-light', border: 'border-commercial/30' },
  resolved: { icon: CheckCircle, bg: 'bg-selfmedia/10', text: 'text-selfmedia-light', border: 'border-selfmedia/30' },
};

export default function NotesBoard() {
  const {
    notes,
    mediaNodes,
    currentClue,
    addNote,
    updateNoteStatus,
    updateNoteContent,
    deleteNote,
  } = useTraceStore();
  
  const [filterStatus, setFilterStatus] = useState<NoteStatus | 'all'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [newNote, setNewNote] = useState({
    nodeId: '',
    status: 'pending' as NoteStatus,
    content: '',
  });
  const [showBriefing, setShowBriefing] = useState(false);
  
  const filteredNotes = filterStatus === 'all'
    ? notes
    : notes.filter(n => n.status === filterStatus);
  
  const getNodeById = (id: string): MediaNode | undefined => {
    return mediaNodes.find(n => n.id === id);
  };
  
  const stats = [
    { status: 'all' as const, label: '全部', count: notes.length },
    { status: 'pending' as NoteStatus, label: '需回应', count: notes.filter(n => n.status === 'pending').length },
    { status: 'contacted' as NoteStatus, label: '已沟通', count: notes.filter(n => n.status === 'contacted').length },
    { status: 'misquote' as NoteStatus, label: '误引源头', count: notes.filter(n => n.status === 'misquote').length },
    { status: 'resolved' as NoteStatus, label: '已处置', count: notes.filter(n => n.status === 'resolved').length },
  ];
  
  const handleAddNote = () => {
    if (!newNote.nodeId || !newNote.content.trim()) return;
    
    const node = getNodeById(newNote.nodeId);
    addNote({
      nodeId: newNote.nodeId,
      nodeName: node?.name || '',
      status: newNote.status,
      content: newNote.content,
    });
    
    setNewNote({ nodeId: '', status: 'pending', content: '' });
    setShowAddModal(false);
  };
  
  const handleStartEdit = (noteId: string, content: string) => {
    setEditingNoteId(noteId);
    setEditContent(content);
  };
  
  const handleSaveEdit = (noteId: string) => {
    updateNoteContent(noteId, editContent);
    setEditingNoteId(null);
    setEditContent('');
  };
  
  const handleExportBriefing = () => {
    setShowBriefing(true);
  };
  
  const handlePrint = () => {
    window.print();
  };
  
  const sortedNodes = [...mediaNodes].sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
  
  return (
    <div className="h-full flex flex-col">
      <div className="flex-shrink-0 p-6 border-b border-white/5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-selfmedia to-selfmedia-dark flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">处置备注</h1>
              <p className="text-sm text-white/40">
                {currentClue?.title || '舆情事件'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-central to-central-dark text-white rounded-lg font-medium text-sm hover:shadow-glow-red transition-all duration-200"
            >
              <Plus className="w-4 h-4" />
              添加备注
            </button>
            <button
              onClick={handleExportBriefing}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-lg font-medium text-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              导出简报
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-6">
          <Filter className="w-4 h-4 text-white/40" />
          {stats.map((stat) => (
            <button
              key={stat.status}
              onClick={() => setFilterStatus(stat.status)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                filterStatus === stat.status
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white/70 hover:bg-white/5'
              )}
            >
              {stat.label}
              <span className={cn(
                'px-2 py-0.5 rounded-full text-xs',
                filterStatus === stat.status ? 'bg-white/20' : 'bg-white/5'
              )}>
                {stat.count}
              </span>
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-4">
          {filteredNotes.map((note, index) => {
            const config = statusConfig[note.status];
            const node = getNodeById(note.nodeId);
            const isEditing = editingNoteId === note.id;
            
            return (
              <div
                key={note.id}
                className={cn(
                  'glass-card rounded-xl p-5 transition-all duration-300 fade-in',
                  'hover:border-white/10'
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', config.bg)}>
                      <config.icon className={cn('w-5 h-5', config.text)} />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{note.nodeName}</h3>
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
                        config.bg, config.text, config.border, 'border'
                      )}>
                        {noteStatusLabels[note.status]}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    {(Object.keys(statusConfig) as NoteStatus[]).map((status) => {
                      if (status === note.status) return null;
                      const statusCfg = statusConfig[status];
                      return (
                        <button
                          key={status}
                          onClick={() => updateNoteStatus(note.id, status)}
                          className={cn(
                            'p-1.5 rounded-lg transition-colors',
                            'hover:bg-white/10 text-white/30 hover:text-white/60'
                          )}
                          title={noteStatusLabels[status]}
                        >
                          <statusCfg.icon className="w-4 h-4" />
                        </button>
                      );
                    })}
                    <button
                      onClick={() => handleStartEdit(note.id, note.content)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-local-light transition-colors"
                      title="编辑"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-central-light transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full p-3 bg-navy-900/50 border border-white/10 rounded-lg text-white text-sm resize-none focus:outline-none focus:border-local/50"
                      rows={3}
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingNoteId(null)}
                        className="px-3 py-1.5 rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => handleSaveEdit(note.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-local/20 text-local-light text-sm hover:bg-local/30 transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        保存
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-white/70 text-sm leading-relaxed">{note.content}</p>
                )}
                
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-1.5 text-xs text-white/30">
                    <Clock className="w-3.5 h-3.5" />
                    <span>更新于 {formatDateTime(note.updatedAt)}</span>
                  </div>
                  {node && (
                    <div className="flex items-center gap-1.5 text-xs text-white/30">
                      <span>阅读量 {formatNumber(node.viewCount)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          
          {filteredNotes.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                <FileText className="w-8 h-8 text-white/20" />
              </div>
              <p className="text-white/30">暂无处置备注</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 text-sm text-local-light hover:text-local-light/80"
              >
                + 添加第一条备注
              </button>
            </div>
          )}
        </div>
      </div>
      
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="glass-card w-full max-w-lg rounded-2xl p-6 m-4 slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">添加处置备注</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">选择媒体节点</label>
                <select
                  value={newNote.nodeId}
                  onChange={(e) => setNewNote(prev => ({ ...prev, nodeId: e.target.value }))}
                  className="w-full p-3 bg-navy-900/50 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-central/50"
                >
                  <option value="">请选择媒体节点</option>
                  {mediaNodes.map(node => (
                    <option key={node.id} value={node.id}>
                      {node.name} - {node.title.slice(0, 20)}...
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm text-white/60 mb-2">处置状态</label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(statusConfig) as NoteStatus[]).map((status) => {
                    const config = statusConfig[status];
                    return (
                      <button
                        key={status}
                        onClick={() => setNewNote(prev => ({ ...prev, status }))}
                        className={cn(
                          'flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all duration-200',
                          newNote.status === status
                            ? `${config.bg} ${config.border} border`
                            : 'bg-white/5 border-transparent hover:bg-white/10'
                        )}
                      >
                        <config.icon className={cn(
                          'w-5 h-5',
                          newNote.status === status ? config.text : 'text-white/40'
                        )} />
                        <span className={cn(
                          'text-xs',
                          newNote.status === status ? config.text : 'text-white/50'
                        )}>
                          {noteStatusLabels[status]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-white/60 mb-2">备注内容</label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="请输入处置备注内容..."
                  className="w-full p-3 bg-navy-900/50 border border-white/10 rounded-lg text-white text-sm resize-none focus:outline-none focus:border-central/50"
                  rows={4}
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-5 py-2.5 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddNote}
                disabled={!newNote.nodeId || !newNote.content.trim()}
                className={cn(
                  'px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  newNote.nodeId && newNote.content.trim()
                    ? 'bg-gradient-to-r from-central to-central-dark text-white hover:shadow-glow-red'
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                )}
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
      
      {showBriefing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-8">
          <div className="bg-navy-900 w-full max-w-2xl max-h-[90vh] overflow-auto rounded-2xl border border-white/10">
            <div className="sticky top-0 bg-navy-900/95 backdrop-blur-sm p-6 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white font-display">舆情传播简报</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-white text-sm hover:bg-white/15 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  打印
                </button>
                <button
                  onClick={() => setShowBriefing(false)}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-8 space-y-8" id="briefing-content">
              <div className="text-center border-b border-white/10 pb-6">
                <h1 className="font-display text-2xl font-bold text-white mb-2">
                  {currentClue?.title || '舆情事件'}
                </h1>
                <p className="text-white/40 text-sm">
                  监测周期：{currentClue?.startTime && formatDateTime(currentClue.startTime)} - {currentClue?.endTime && formatDateTime(currentClue.endTime)}
                </p>
                <p className="text-white/40 text-sm mt-1">
                  生成时间：{formatDateTime(new Date().toISOString())}
                </p>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-central rounded-full" />
                  传播概览
                </h3>
                <div className="grid grid-cols-4 gap-4">
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-white">{mediaNodes.length}</p>
                    <p className="text-xs text-white/40 mt-1">传播节点</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-white">
                      {formatNumber(mediaNodes.reduce((s, n) => s + n.viewCount, 0))}
                    </p>
                    <p className="text-xs text-white/40 mt-1">总阅读量</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-white">{notes.length}</p>
                    <p className="text-xs text-white/40 mt-1">处置备注</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-selfmedia-light">
                      {notes.filter(n => n.status === 'resolved').length}
                    </p>
                    <p className="text-xs text-white/40 mt-1">已处置</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-local rounded-full" />
                  重点传播节点
                </h3>
                <div className="space-y-3">
                  {sortedNodes.map((node, index) => (
                    <div key={node.id} className="flex items-center gap-4 p-3 bg-white/5 rounded-lg">
                      <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold text-white/60">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">{node.name}</p>
                        <p className="text-white/40 text-xs truncate">{node.title}</p>
                      </div>
                      <span className="text-white/60 text-sm font-medium">
                        {formatNumber(node.viewCount)} 阅读
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-selfmedia rounded-full" />
                  处置进展
                </h3>
                <div className="space-y-3">
                  {notes.map((note) => {
                    const config = statusConfig[note.status];
                    return (
                      <div key={note.id} className="p-4 bg-white/5 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium text-sm">{note.nodeName}</span>
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded',
                            config.bg, config.text
                          )}>
                            {noteStatusLabels[note.status]}
                          </span>
                        </div>
                        <p className="text-white/60 text-sm">{note.content}</p>
                        <p className="text-white/30 text-xs mt-2">{formatDateTime(note.updatedAt)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/10">
                <p className="text-center text-white/20 text-xs">
                  本简报由舆情传播链路追踪系统自动生成
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
