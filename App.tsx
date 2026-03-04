import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client'; // เพิ่มบรรทัดนี้เพื่อเชื่อมหน้าจอ
import Header from './components/Header';
import ReportForm from './components/ReportForm';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import UserHistory from './components/UserHistory';
import { supabase } from './supabase';
import { Report } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'user' | 'admin' | 'history'>('user');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [myReportIds, setMyReportIds] = useState<string[]>([]);
  const [lastReportId, setLastReportId] = useState<string | null>(null);

  useEffect(() => {
    const savedIds = localStorage.getItem('my_report_ids');
    if (savedIds) {
      try {
        setMyReportIds(JSON.parse(savedIds));
      } catch (e) {
        console.error('Error parsing saved report IDs', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('my_report_ids', JSON.stringify(myReportIds));
  }, [myReportIds]);

  useEffect(() => {
    const fetchReports = async () => {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('timestamp', { ascending: false });
      
      if (error) {
        console.error('Error fetching reports:', error);
      } else {
        setReports(data || []);
      }
    };

    fetchReports();

    const subscription = supabase
      .channel('reports_channel')
      .on('postgres_changes' as any, { event: '*', table: 'reports' }, (payload: any) => {
        if (payload.eventType === 'INSERT') {
          setReports(prev => [payload.new as Report, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setReports(prev => prev.map(r => r.id === payload.new.id ? payload.new as Report : r));
        } else if (payload.eventType === 'DELETE') {
          setReports(prev => prev.filter(r => r.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const handleReportSubmit = async (reportData: Omit<Report, 'id' | 'timestamp' | 'image_url'>, imageFile: File) => {
    setLoading(true);
    try {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `damage-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('fixit-pro')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('fixit-pro')
        .getPublicUrl(filePath);

      const newId = Math.random().toString(36).substr(2, 9).toUpperCase();
      const newReport = {
        ...reportData,
        id: newId,
        timestamp: Date.now(),
        image_url: publicUrl,
        status: 'pending' // เพิ่มสถานะเริ่มต้น
      };

      const { error: insertError } = await supabase
        .from('reports')
        .insert([newReport]);

      if (insertError) throw insertError;

      setMyReportIds(prev => [newId, ...prev]);
      setLastReportId(newId);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 10000);
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการส่งข้อมูล: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    const { error } = await supabase
      .from('reports')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Error updating status:', error);
      alert('ไม่สามารถอัปเดตสถานะได้');
    }
  };

  const handleDeleteReport = async (id: string) => {
    const { error } = await supabase
      .from('reports')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting report:', error);
      alert('ไม่สามารถลบรายการได้');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
            <button onClick={() => setView('user')} className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${view === 'user' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>แจ้งซ่อม</button>
            <button onClick={() => setView('history')} className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${view === 'history' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>ประวัติ</button>
            <button onClick={() => setView('admin')} className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${view === 'admin' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>Admin</button>
          </div>
          {view === 'admin' && isAdminLoggedIn && (
            <button onClick={() => setIsAdminLoggedIn(false)} className="text-red-500 font-bold text-xs sm:text-sm hover:underline ml-4">ออกจากระบบ</button>
          )}
        </div>
      </div>
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8">
        {view === 'user' ? (
          <div className="space-y-12">
            <div className="text-center">
              <h2 className="text-4xl font-black text-gray-900 mb-4">แจ้งซ่อมของชำรุด <span className="text-blue-600">ภายในโรงเรียน</span></h2>
            </div>
            {showSuccess && <div className="bg-green-50 p-6 rounded-3xl text-green-800 font-bold text-center">ส่งข้อมูลเสร็จสิ้น! ID: {lastReportId}</div>}
            <ReportForm onReportSubmit={handleReportSubmit} isLoading={loading} />
          </div>
        ) : view === 'history' ? (
          <UserHistory reports={reports} myReportIds={myReportIds} />
        ) : (
          <div>
            {!isAdminLoggedIn ? (
              <AdminLogin onLoginSuccess={() => setIsAdminLoggedIn(true)} />
            ) : (
              <AdminDashboard reports={reports} onUpdateStatus={handleStatusUpdate} onDeleteReport={handleDeleteReport} />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

// ส่วนสำคัญที่ทำให้หายขาว: เชื่อมต่อโค้ดกับไฟล์ HTML
const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

export default App;
