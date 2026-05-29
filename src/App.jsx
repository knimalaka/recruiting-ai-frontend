import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { JobProvider } from './context/JobContext';
import { UserProvider } from './context/UserContext';
import { NavBar } from './components/NavBar';
import { PostJob } from './pages/PostJob';
import { Shortlist } from './pages/Shortlist';
import { Interviews } from './pages/Interviews';
import { Tracker } from './pages/Tracker';
import { ChatWidget } from './components/ChatWidget';
import { Login } from './pages/Login';
import { Welcome } from './pages/Welcome';
import { OnboardingList } from './pages/onboarding/OnboardingList';
import { OnboardingCreate } from './pages/onboarding/OnboardingCreate';
import { OnboardingDetail } from './pages/onboarding/OnboardingDetail';
import { OnboardingDashboard } from './pages/onboarding/OnboardingDashboard';

export default function App() {
  return (
    <UserProvider>
      <JobProvider>
        <BrowserRouter>
          <div className="flex min-h-screen rm-icon-bg">
            <NavBar />
            <main className="flex-1 overflow-y-auto">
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
                <Route path="/onboarding"           element={<div className="p-10 max-w-5xl"><OnboardingList /></div>} />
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
