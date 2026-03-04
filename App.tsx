
import React, { useState, useEffect } from 'react';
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

  // Load user's own report IDs from localStorage on mount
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

  // Save user's own report IDs to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('my_report_ids', JSON.stringify(myReportIds));
  }, [myReportIds]);

  // Fetch initial reports and setup real-time subscription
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

    // Setup Realtime subscription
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
      // 1. Upload image to Supabase Storage
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `damage-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('fixit-pro')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      // 2. Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('fixit-pro')
        .getPublicUrl(filePath);

      // 3. Insert record into reports table
      const newId = Math.random().toString(36).substr(2, 9).toUpperCase();
      const newReport = {
        ...reportData,
        id: newId,
        timestamp: Date.now(),
        image_url: publicUrl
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

  const myReports = reports.filter(report => myReportIds.includes(report.id));

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      
      {/* Navigation Bar */}
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setView('user')}
              className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                view === 'user' ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <i className="fa-solid fa-paper-plane mr-2"></i>
              แจ้งซ่อม
            </button>
            <button 
              onClick={() => setView('history')}
              className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                view === 'history' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <i className="fa-solid fa-clock-rotate-left mr-2"></i>
              ประวัติ
            </button>
            <button 
              onClick={() => setView('admin')}
              className={`px-4 sm:px-6 py-2 rounded-full font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
                view === 'admin' ? 'bg-gray-900 text-white shadow-lg shadow-gray-200' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <i className="fa-solid fa-user-shield mr-2"></i>
              Admin
            </button>
          </div>
          
          {view === 'admin' && isAdminLoggedIn && (
            <button 
              onClick={() => setIsAdminLoggedIn(false)}
              className="text-red-500 font-bold text-xs sm:text-sm hover:underline ml-4"
            >
              ออกจากระบบ
            </button>
          )}
        </div>
      </div>

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {view === 'user' ? (
          <div className="space-y-12">
            <div className="text-center">
              <h2 className="text-4xl sm:text-5xl font-black text-gray-900 mb-4 tracking-tight">
                แจ้งซ่อมของชำรุด <span className="text-blue-600">ภายในโรงเรียน</span>
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto leading-relaxed text-lg">
                สามารถแจ้งได้ 24 ชั่วโมง
              </p>
            </div>

            {showSuccess && (
              <div className="bg-green-50 border border-green-100 p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-4 animate-in fade-in zoom-in duration-500">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fa-solid fa-circle-check text-xl"></i>
                </div>
                <div className="flex-grow text-center sm:text-left">
                  <p className="text-green-800 font-bold">ส่งข้อมูลเสร็จสิ้น</p>
                  <p className="text-green-600 text-sm">ข้อมูลของคุณถูกส่งไปยังระบบแอดมินเรียบร้อยแล้ว</p>
                  {lastReportId && (
                    <div className="mt-2 flex items-center justify-center sm:justify-start gap-2">
                      <span className="text-xs font-bold text-green-700 bg-green-100 px-2 py-1 rounded">ID: {lastReportId}</span>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(lastReportId);
                          alert('คัดลอกรหัสแจ้งซ่อมแล้ว!');
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:underline"
                      >
                        คัดลอกรหัส
                      </button>
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setView('history')}
                  className="bg-green-600 text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-green-700 transition-colors"
                >
                  ดูประวัติ
                </button>
              </div>
            )}

            <ReportForm onReportSubmit={handleReportSubmit} isLoading={loading} />
          </div>
        ) : view === 'history' ? (
          <UserHistory reports={reports} myReportIds={myReportIds} />
        ) : (
          <div>
            {!isAdminLoggedIn ? (
              <AdminLogin onLoginSuccess={() => setIsAdminLoggedIn(true)} />
            ) : (
              <AdminDashboard 
                reports={reports} 
                onUpdateStatus={handleStatusUpdate} 
                onDeleteReport={handleDeleteReport}
              />
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t py-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-gray-900 text-white p-1.5 rounded-lg">
              <i className="fa-solid fa-wrench"></i>
            </div>
            <span className="font-bold text-gray-900">FixIt Pro</span>
          </div>
          <p className="text-gray-400 text-sm">
            © 2024 FixIt Pro Intelligence. ระบบจัดการแจ้งซ่อมอาคารและสถานที่ <br className="hidden sm:block" /> 
            พัฒนาด้วยเทคโนโลยี AI และ Real-time Communication
          </p>
          <div className="flex justify-center gap-6 mt-8">
            <i className="fa-brands fa-facebook text-gray-300 hover:text-blue-600 text-xl cursor-pointer"></i>
            <i className="fa-brands fa-line text-gray-300 hover:text-green-500 text-xl cursor-pointer"></i>
            <i className="fa-brands fa-instagram text-gray-300 hover:text-pink-600 text-xl cursor-pointer"></i>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
