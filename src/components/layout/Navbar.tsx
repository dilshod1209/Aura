import { Link } from 'react-router-dom';
import { Sparkles, LayoutDashboard, User, Globe } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { auth } from '@/src/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useLanguage } from '@/src/context/LanguageContext';

export const Navbar = () => {
  const [user] = useAuthState(auth);
  const { language, setLanguage, t } = useLanguage();
  const isAdmin = localStorage.getItem('aura_guide_admin') === 'true';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between glass rounded-2xl px-6 py-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl group-hover:rotate-12 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gradient">Aura Guide</span>
        </Link>

        <div className="flex items-center gap-4">
          <div className="flex items-center bg-slate-100 rounded-xl p-1">
            <button
              onClick={() => setLanguage('uz')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                language === 'uz' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
              }`}
            >
              UZ
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                language === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
              }`}
            >
              EN
            </button>
          </div>

          <Link to="/assessment">
            <Button variant="ghost" size="sm">{t.nav.startTest}</Button>
          </Link>
          {(user || isAdmin) ? (
            <Link to="/admin">
              <Button variant="outline" size="sm" className="gap-2">
                <LayoutDashboard className="w-4 h-4" />
                {t.nav.admin}
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="sm" className="gap-2">
                <User className="w-4 h-4" />
                {t.nav.login}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
