import { create } from 'zustand';
import type { MediaNode, Clue, Note, MediaType, NoteStatus } from '@/types';
import { mockMediaNodes, mockClue, mockClueHistory, mockNotes } from '@/data/mockData';

interface TraceStore {
  currentClue: Clue | null;
  mediaNodes: MediaNode[];
  notes: Note[];
  selectedNodeId: string | null;
  filterTypes: MediaType[];
  clueHistory: Clue[];
  isTracking: boolean;
  
  setCurrentClue: (clue: Clue | null) => void;
  setMediaNodes: (nodes: MediaNode[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  toggleFilterType: (type: MediaType) => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNoteStatus: (noteId: string, status: NoteStatus) => void;
  updateNoteContent: (noteId: string, content: string) => void;
  deleteNote: (noteId: string) => void;
  startTracking: (clueData: Partial<Clue>) => Promise<void>;
  getNodeById: (id: string) => MediaNode | undefined;
  getNotesByNodeId: (nodeId: string) => Note[];
  getFilteredNodes: () => MediaNode[];
}

export const useTraceStore = create<TraceStore>((set, get) => ({
  currentClue: mockClue,
  mediaNodes: mockMediaNodes,
  notes: mockNotes,
  selectedNodeId: null,
  filterTypes: ['central', 'local', 'commercial', 'selfmedia'],
  clueHistory: mockClueHistory,
  isTracking: false,

  setCurrentClue: (clue) => set({ currentClue: clue }),
  
  setMediaNodes: (nodes) => set({ mediaNodes: nodes }),
  
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  
  toggleFilterType: (type) => set((state) => {
    const hasType = state.filterTypes.includes(type);
    return {
      filterTypes: hasType
        ? state.filterTypes.filter(t => t !== type)
        : [...state.filterTypes, type]
    };
  }),
  
  addNote: (noteData) => set((state) => {
    const now = new Date().toISOString();
    const newNote: Note = {
      ...noteData,
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    return { notes: [...state.notes, newNote] };
  }),
  
  updateNoteStatus: (noteId, status) => set((state) => ({
    notes: state.notes.map(note =>
      note.id === noteId
        ? { ...note, status, updatedAt: new Date().toISOString() }
        : note
    )
  })),
  
  updateNoteContent: (noteId, content) => set((state) => ({
    notes: state.notes.map(note =>
      note.id === noteId
        ? { ...note, content, updatedAt: new Date().toISOString() }
        : note
    )
  })),
  
  deleteNote: (noteId) => set((state) => ({
    notes: state.notes.filter(note => note.id !== noteId)
  })),
  
  startTracking: async (clueData) => {
    set({ isTracking: true });
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newClue: Clue = {
      id: `clue-${Date.now()}`,
      title: clueData.title || '新追踪线索',
      url: clueData.url,
      keyword: clueData.keyword,
      startTime: clueData.startTime || new Date().toISOString(),
      endTime: clueData.endTime || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      status: 'completed',
      nodeCount: mockMediaNodes.length,
    };
    
    set({
      currentClue: newClue,
      mediaNodes: mockMediaNodes,
      clueHistory: [newClue, ...get().clueHistory],
      isTracking: false,
    });
  },
  
  getNodeById: (id) => get().mediaNodes.find(n => n.id === id),
  
  getNotesByNodeId: (nodeId) => get().notes.filter(n => n.nodeId === nodeId),
  
  getFilteredNodes: () => {
    const { mediaNodes, filterTypes } = get();
    return mediaNodes.filter(node => filterTypes.includes(node.type));
  },
}));
