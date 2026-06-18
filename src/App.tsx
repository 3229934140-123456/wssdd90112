import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AppLayout from '@/components/Layout/AppLayout';
import ClueInput from '@/pages/ClueInput';
import TraceMap from '@/pages/TraceMap';
import NotesBoard from '@/pages/NotesBoard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<ClueInput />} />
          <Route path="/trace" element={<TraceMap />} />
          <Route path="/notes" element={<NotesBoard />} />
        </Route>
      </Routes>
    </Router>
  );
}
