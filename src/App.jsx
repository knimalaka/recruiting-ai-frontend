import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { JobProvider } from './context/JobContext';
import { NavBar } from './components/NavBar';
import { PostJob } from './pages/PostJob';
import { Shortlist } from './pages/Shortlist';
import { Interviews } from './pages/Interviews';
import { Tracker } from './pages/Tracker';
import { ChatWidget } from './components/ChatWidget';

export default function App() {
  return (
    <JobProvider>
      <BrowserRouter>
        <div className="flex min-h-screen rm-icon-bg">
          <NavBar />
          <main className="flex-1 p-10 max-w-4xl overflow-y-auto">
            <Routes>
              <Route path="/post-job"   element={<PostJob />} />
              <Route path="/shortlist"  element={<Shortlist />} />
              <Route path="/interviews" element={<Interviews />} />
              <Route path="/tracker"    element={<Tracker />} />
              <Route path="*"           element={<Navigate to="/post-job" replace />} />
            </Routes>
          </main>
        </div>
        <ChatWidget />
      </BrowserRouter>
    </JobProvider>
  );
}
