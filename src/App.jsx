import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { JobProvider } from './context/JobContext';
import { UserProvider } from './context/UserContext';
import { NavBar } from './components/NavBar';
import { UserAvatar } from './components/UserAvatar';
import { PostJob } from './pages/PostJob';
import { Shortlist } from './pages/Shortlist';
import { Interviews } from './pages/Interviews';
import { Tracker } from './pages/Tracker';
import { ChatWidget } from './components/ChatWidget';
import { Login } from './pages/Login';
import { Welcome } from './pages/Welcome';
import { OnboardingCreate } from './pages/onboarding/OnboardingCreate';
import { OnboardingDetail } from './pages/onboarding/OnboardingDetail';
import { OnboardingDashboard } from './pages/onboarding/OnboardingDashboard';

function TopRightAvatar() {
  const location = useLocation();
  const hidden = location.pathname === '/' || location.pathname === '/login';
  if (hidden) return null;
  return (
    <div className="fixed top-4 right-6 z-40">
      <UserAvatar />
    </div>
  );
}

export default function App() {
  return (
    <UserProvider>
      <JobProvider>
        <BrowserRouter>
          <div className="flex h-screen rm-icon-bg overflow-hidden">
            <NavBar />
            <main className="flex-1 overflow-y-auto">
              <TopRightAvatar />
              <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />

                {/* Welcome landing */}
                <Route path="/" element={<Welcome />} />

                {/* Recruitment under /recruitment/* */}
                <Route path="/recruitment/post-job"   element={<div className="p-10 max-w-4xl"><PostJob /></div>} />
                <Route path="/recruitment/shortlist"  element={<div className="p-10 max-w-4xl"><Shortlist /></div>} />
                <Route path="/recruitment/interviews" element={<div className="p-10 max-w-4xl"><Interviews /></div>} />
                <Route path="/recruitment/tracker"    element={<div className="p-10 max-w-4xl"><Tracker /></div>} />

                {/* Legacy redirects */}
                <Route path="/post-job"   element={<Navigate to="/recruitment/post-job" replace />} />
                <Route path="/shortlist"  element={<Navigate to="/recruitment/shortlist" replace />} />
                <Route path="/interviews" element={<Navigate to="/recruitment/interviews" replace />} />
                <Route path="/tracker"    element={<Navigate to="/recruitment/tracker" replace />} />

                {/* Onboarding */}
                <Route path="/onboarding"           element={<Navigate to="/onboarding/dashboard" replace />} />
                <Route path="/onboarding/new"       element={<div className="p-10 max-w-4xl"><OnboardingCreate /></div>} />
                <Route path="/onboarding/dashboard" element={<div className="p-10"><OnboardingDashboard /></div>} />
                <Route path="/onboarding/:id"       element={<div className="p-10 max-w-4xl"><OnboardingDetail /></div>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
          <ChatWidget />
        </BrowserRouter>
      </JobProvider>
    </UserProvider>
  );
}
