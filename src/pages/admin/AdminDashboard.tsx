import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Users, FileText, Settings, LogOut, 
  TrendingUp, UserPlus, Map, Download, Search, Filter, 
  BarChart3, PieChart as PieChartIcon, Sparkles, AlertCircle,
  Database, FileSpreadsheet
} from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/src/components/ui/Card';
import { auth, db, handleFirestoreError, OperationType } from '@/src/firebase';
import { signOut } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot, getDocs, limit } from 'firebase/firestore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { useLanguage } from '@/src/context/LanguageContext';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const studentsQuery = query(collection(db, 'students'), orderBy('createdAt', 'desc'));
    const resultsQuery = query(collection(db, 'results'), orderBy('createdAt', 'desc'));

    const unsubStudents = onSnapshot(studentsQuery, (snapshot) => {
      setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'students'));

    const unsubResults = onSnapshot(resultsQuery, (snapshot) => {
      setResults(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'results'));

    return () => {
      unsubStudents();
      unsubResults();
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('aura_guide_admin');
    navigate('/login');
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: t.admin.sidebar.dashboard, path: '/admin' },
    { icon: Users, label: t.admin.sidebar.students, path: '/admin/students' },
    { icon: FileText, label: t.admin.sidebar.editor, path: '/admin/editor' },
    { icon: Map, label: t.admin.sidebar.regions, path: '/admin/regions' },
    { icon: Settings, label: t.admin.sidebar.settings, path: '/admin/settings' },
  ];

  return (
    <div className="flex min-h-[calc(100vh-120px)] gap-8">
      {/* Sidebar */}
      <aside className="w-64 glass rounded-3xl p-6 flex flex-col gap-8 sticky top-24 h-fit">
        <div className="space-y-2">
          {sidebarItems.map((item) => (
            <Link key={item.path} to={item.path}>
              <Button
                variant={location.pathname === item.path ? 'primary' : 'ghost'}
                className="w-full justify-start gap-3"
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Button>
            </Link>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100 space-y-4">
          <Button variant="outline" className="w-full gap-2 text-indigo-600 border-indigo-100 bg-indigo-50/50">
            <Database className="w-4 h-4" />
            {t.admin.sidebar.export}
          </Button>
          <Button variant="ghost" onClick={handleLogout} className="w-full justify-start gap-3 text-red-600 hover:bg-red-50">
            <LogOut className="w-5 h-5" />
            {t.admin.sidebar.logout}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 space-y-8">
        <Routes>
          <Route path="/" element={<DashboardOverview students={students} results={results} />} />
          <Route path="/students" element={<StudentManagement students={students} results={results} />} />
          <Route path="/editor" element={<TestEditor />} />
          <Route path="/regions" element={<RegionAnalytics students={students} />} />
          <Route path="/settings" element={<SettingsView />} />
        </Routes>
      </main>
    </div>
  );
};

const DashboardOverview = ({ students, results }: { students: any[], results: any[] }) => {
  const { t } = useLanguage();
  // Process data for charts
  const careerData = results.reduce((acc: any[], res) => {
    const existing = acc.find(item => item.name === res.auraColor);
    if (existing) existing.value++;
    else acc.push({ name: res.auraColor, value: 1 });
    return acc;
  }, []);

  const registrationData = students.reduce((acc: any[], std) => {
    const date = std.createdAt?.toDate().toLocaleDateString() || 'Unknown';
    const existing = acc.find(item => item.date === date);
    if (existing) existing.count++;
    else acc.push({ date, count: 1 });
    return acc;
  }, []).slice(-7);

  const COLORS = ['#3b82f6', '#8b5cf6', '#eab308', '#22c55e', '#ef4444'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { icon: Users, label: t.admin.stats.totalStudents, value: students.length, color: 'bg-blue-500' },
          { icon: FileText, label: t.admin.stats.testsTaken, value: results.length, color: 'bg-purple-500' },
          { icon: TrendingUp, label: t.admin.stats.completionRate, value: '94%', color: 'bg-green-500' },
          { icon: AlertCircle, label: t.admin.stats.needsSupport, value: '12', color: 'bg-red-500' }
        ].map((stat, i) => (
          <Card key={i} className="glass border-none">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`${stat.color} p-3 rounded-2xl text-white shadow-lg`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                <h4 className="text-2xl font-black text-slate-900">{stat.value}</h4>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="glass">
          <CardHeader>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              {t.admin.charts.careerDist}
            </h3>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={careerData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {careerData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              {t.admin.charts.dailyReg}
            </h3>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationData}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const StudentManagement = ({ students, results }: { students: any[], results: any[] }) => {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');

  const filteredStudents = students.filter(s => 
    s.fullName.toLowerCase().includes(search.toLowerCase()) ||
    s.school.toLowerCase().includes(search.toLowerCase()) ||
    s.region.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder={t.admin.students.search}
            className="w-full pl-12 pr-4 py-3 rounded-2xl glass border-none focus:ring-2 focus:ring-indigo-500 outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="gap-2">
          <Filter className="w-4 h-4" />
          Filter
        </Button>
        <Button className="gap-2 bg-green-600 hover:bg-green-700">
          <FileSpreadsheet className="w-4 h-4" />
          {t.admin.students.downloadExcel}
        </Button>
      </div>

      <Card className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.name}</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.school}</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.region}</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.aura}</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.date}</th>
                <th className="px-6 py-4 text-sm font-bold text-slate-600">{t.admin.students.table.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => {
                const result = results.find(r => r.studentId === student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{student.fullName}</td>
                    <td className="px-6 py-4 text-slate-600">{student.school}</td>
                    <td className="px-6 py-4 text-slate-600">{student.region}</td>
                    <td className="px-6 py-4">
                      {result ? (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                          result.auraColor === 'blue' ? 'bg-blue-500' :
                          result.auraColor === 'purple' ? 'bg-purple-500' :
                          result.auraColor === 'yellow' ? 'bg-yellow-500' :
                          result.auraColor === 'green' ? 'bg-green-500' :
                          'bg-red-500'
                        }`}>
                          {result.auraColor.toUpperCase()}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">No Test</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {student.createdAt?.toDate().toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <Button variant="ghost" size="sm" className="text-indigo-600">View Details</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const TestEditor = () => {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-900">{t.admin.sidebar.editor}</h2>
        <Button className="gap-2">Add New Question</Button>
      </div>
      <Card className="glass p-12 text-center space-y-4">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">
          <FileText className="w-10 h-10 text-indigo-600" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Question Management</h3>
        <p className="text-slate-500 max-w-md mx-auto">
          Hozirda 25 ta savol faol holatda. Savollarni tahrirlash yoki yangi savollar qo'shish uchun ushbu moduldan foydalaning.
        </p>
      </Card>
    </div>
  );
};

const RegionAnalytics = ({ students }: { students: any[] }) => {
  const { t } = useLanguage();
  const regionData = students.reduce((acc: any[], std) => {
    const existing = acc.find(item => item.name === std.region);
    if (existing) existing.value++;
    else acc.push({ name: std.region, value: 1 });
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-slate-900">{t.admin.sidebar.regions}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="glass p-6 h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regionData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} width={100} />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" radius={[0, 10, 10, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="glass p-12 flex flex-col items-center justify-center text-center gap-4">
          <Map className="w-16 h-16 text-indigo-600" />
          <h3 className="text-xl font-bold text-slate-900">Geographic Distribution</h3>
          <p className="text-slate-500">Qaysi hududlarda o'quvchilar ko'proq yordamga muhtojligini ko'rsatuvchi issiqlik xaritasi.</p>
        </Card>
      </div>
    </div>
  );
};

const SettingsView = () => {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black text-slate-900">{t.admin.sidebar.settings}</h2>
      <Card className="glass p-6 space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">General Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Platform Name</label>
              <input type="text" className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none" defaultValue="Aura Guide" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Admin Email</label>
              <input type="email" className="w-full px-4 py-2 rounded-xl border border-slate-200 outline-none" defaultValue="admin@auraguide.uz" />
            </div>
          </div>
        </div>
        <Button>Save Changes</Button>
      </Card>
    </div>
  );
};
