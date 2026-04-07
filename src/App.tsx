import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { LandingPage } from './pages/LandingPage';
import { AssessmentPage } from './pages/AssessmentPage';
import { ResultPage } from './pages/ResultPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { LoginPage } from './pages/LoginPage';
import { auth } from './firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { LanguageProvider } from './context/LanguageContext';

function App() {
  const [user, loading] = useAuthState(auth);
  const isAdmin = localStorage.getItem('aura_guide_admin') === 'true';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-aura">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-indigo-500 rounded-full" />
          <p className="text-indigo-600 font-medium">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  return (
    <LanguageProvider>
      <Router>
        <div className="min-h-screen bg-aura">
          <Navbar />
          <main className="pt-24 pb-12 px-6">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/assessment" element={<AssessmentPage />} />
              <Route path="/result/:id" element={<ResultPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route 
                path="/admin/*" 
                element={(user || isAdmin) ? <AdminDashboard /> : <Navigate to="/login" />} 
              />
            </Routes>
          </main>
        </div>
      </Router>
    </LanguageProvider>
  );
}

export default App;
