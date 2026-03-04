import React, { useState } from 'react';
import { Report } from '../types';

interface UserHistoryProps {
  reports: Report[];
  myReportIds: string[];
}

const UserHistory: React.FC<UserHistoryProps> = ({ reports, myReportIds }) => {
  const [searchId, setSearchId] = useState('');
  
  // If searching, filter from all reports. If not, show only user's reports.
  const displayReports = searchId.trim() 
    ? reports.filter(r => r.id.toLowerCase().includes(searchId.toLowerCase()))
    : reports.filter(r => myReportIds.includes(r.id));

  const getStatusProgress = (status: string) => {
    switch (status) {
      case 'รอดำเนินการ': return 'w-1/3 bg-blue-500';
      case 'กำลังดำเนินการ': return 'w-2/3 bg-amber-500';
      case 'เสร็จสิ้น': return 'w-full bg-green-500';
      default: return 'w-0';
    }
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'รอดำเนินการ': return 1;
      case 'กำลังดำเนินการ': return 2;
      case 'เสร็จสิ้น': return 3;
      default: return 0;
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
          ประวัติการ <span className="text-blue-600">แจ้งซ่อมของคุณ</span>
        </h2>
        <p className="text-gray-500 max-w-xl mx-auto leading-relaxed">
          ติดตามสถานะรายการที่คุณเคยแจ้งไว้ ข้อมูลจะถูกเก็บไว้เพื่อให้คุณตรวจสอบได้ตลอดเวลา
        </p>
      </div>

      {/* Search Bar */}
      <div className="max-w-md mx-auto mb-10">
        <div className="relative">
          <input 
            type="text" 
            placeholder="ค้นหาด้วยรหัสแจ้งซ่อม (ID)..." 
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="w-full px-6 py-4 rounded-2xl border border-gray-200 shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all pl-12"
          />
          <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"></i>
        </div>
        {searchId && (
          <p className="text-xs text-center mt-2 text-gray-400">
            กำลังแสดงผลการค้นหาสำหรับ: <span className="font-bold text-blue-600">{searchId}</span>
          </p>
        )}
      </div>

      {displayReports.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
          <div className="w-20 h-20 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-clock-rotate-left text-3xl"></i>
          </div>
          <p className="text-gray-500 font-bold">
            {searchId ? 'ไม่พบข้อมูลที่ตรงกับรหัสนี้' : 'คุณยังไม่มีประวัติการแจ้งซ่อม'}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {searchId ? 'กรุณาตรวจสอบรหัส ID อีกครั้ง' : 'รายการที่คุณแจ้งจะปรากฏที่นี่'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {displayReports.map((report) => (
            <div key={report.id} className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col group hover:shadow-2xl transition-all duration-300">
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={report.image_url} 
                  alt={report.damageDetails} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-lg ${
                    report.status === 'เสร็จสิ้น' ? 'bg-green-500 text-white' : 
                    report.status === 'กำลังดำเนินการ' ? 'bg-amber-500 text-white' : 
                    'bg-blue-600 text-white'
                  }`}>
                    {report.status}
                  </span>
                </div>
              </div>
              
              <div className="p-6 space-y-6 flex-grow">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest">
                    <i className="fa-solid fa-calendar-day"></i>
                    {new Date(report.timestamp).toLocaleString('th-TH')}
                  </div>
                  <div className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                    ID: {report.id}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-black text-gray-900 mb-1 line-clamp-1">{report.damageDetails}</h3>
                  <div className="flex items-center gap-2 text-gray-500 text-sm">
                    <i className="fa-solid fa-location-dot text-red-500"></i>
                    {report.damageLocation}
                  </div>
                </div>

                {/* Status Tracker */}
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    <span className={getStatusStep(report.status) >= 1 ? 'text-blue-600' : ''}>รับเรื่อง</span>
                    <span className={getStatusStep(report.status) >= 2 ? 'text-amber-600' : ''}>กำลังซ่อม</span>
                    <span className={getStatusStep(report.status) >= 3 ? 'text-green-600' : ''}>เสร็จสิ้น</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ease-out ${getStatusProgress(report.status)}`}></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-1 rounded font-bold uppercase tracking-widest">
                      {report.reporterType}
                    </span>
                    <span className="text-sm font-bold text-gray-900">{report.reporterName}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserHistory;
