import React from 'react';
import { Report } from '../types';

interface AdminDashboardProps {
  reports: Report[];
  onUpdateStatus: (id: string, status: string) => void;
  onDeleteReport: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ reports, onUpdateStatus, onDeleteReport }) => {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-gray-900">รายการแจ้งซ่อมทั้งหมด</h2>
          <p className="text-gray-500">จัดการและติดตามสถานะการซ่อมแซม</p>
        </div>
        <div className="bg-blue-100 text-blue-600 px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-2">
          <i className="fa-solid fa-list-check"></i>
          {reports.length} รายการ
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
          <div className="w-20 h-20 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fa-solid fa-inbox text-3xl"></i>
          </div>
          <p className="text-gray-500 font-bold">ยังไม่มีข้อมูลการแจ้งซ่อมในระบบ</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <div key={report.id} className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col group hover:shadow-2xl transition-all duration-300">
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={report.image_url} 
                  alt={report.damageDetails} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                  <select
                    value={report.status}
                    onChange={(e) => onUpdateStatus(report.id, e.target.value)}
                    className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-lg outline-none cursor-pointer border-none ${
                      report.status === 'เสร็จสิ้น' ? 'bg-green-500 text-white' : 
                      report.status === 'กำลังดำเนินการ' ? 'bg-amber-500 text-white' : 
                      'bg-blue-600 text-white'
                    }`}
                  >
                    <option value="รอดำเนินการ" className="bg-white text-gray-900">รอดำเนินการ</option>
                    <option value="กำลังดำเนินการ" className="bg-white text-gray-900">กำลังดำเนินการ</option>
                    <option value="เสร็จสิ้น" className="bg-white text-gray-900">เสร็จสิ้น</option>
                  </select>
                  <button
                    onClick={() => onDeleteReport(report.id)}
                    className="w-8 h-8 bg-white/20 hover:bg-red-500 text-white rounded-full backdrop-blur-md flex items-center justify-center transition-all shadow-lg"
                    title="ลบรายการ"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
              
              <div className="p-6 space-y-4 flex-grow">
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

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                        {report.reporterType}
                      </p>
                      <p className="text-sm font-bold text-gray-900">{report.reporterName}</p>
                    </div>
                  </div>
                  <button className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-black transition-colors">
                    <i className="fa-solid fa-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
