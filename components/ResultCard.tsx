
import React from 'react';
import { AnalysisResult } from '../types';

interface ResultCardProps {
  result: AnalysisResult;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'สูง': return 'bg-red-100 text-red-700 border-red-200';
      case 'ปานกลาง': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-green-100 text-green-700 border-green-200';
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{result.itemName}</h2>
            <p className="text-gray-500 text-sm">วิเคราะห์โดย AI FixIt Pro</p>
          </div>
          <div className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getSeverityColor(result.damageSeverity)}`}>
            ความเสียหาย: {result.damageSeverity}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <section>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">รายละเอียดความเสียหาย</h3>
              <p className="text-gray-700 leading-relaxed">{result.damageDescription}</p>
            </section>

            <section className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
              <h3 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                <i className="fa-solid fa-calculator"></i>
                ประมาณการราคาซ่อมแซม
              </h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-blue-700">฿{result.estimatedCostMin.toLocaleString()} - ฿{result.estimatedCostMax.toLocaleString()}</span>
              </div>
              <p className="text-blue-500 text-xs mt-2 italic">*ราคาอาจเปลี่ยนแปลงตามยี่ห้อและคุณภาพอะไหล่</p>
            </section>
          </div>

          <div className="space-y-6">
            <section>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">คำแนะนำในการซ่อมแซม</h3>
              <ul className="space-y-3">
                {result.repairSuggestions.map((step, idx) => (
                  <li key={idx} className="flex gap-3 text-gray-700 text-sm">
                    <span className="flex-shrink-0 w-6 h-6 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center font-bold text-xs">{idx + 1}</span>
                    {step}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">อะไหล่ที่ต้องเตรียม</h3>
              <div className="flex flex-wrap gap-2">
                {result.partsToReplace.map((part, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">
                    {part}
                  </span>
                ))}
              </div>
            </section>

            <div className={`p-4 rounded-2xl flex items-center gap-3 ${result.canDiy ? 'bg-green-50 border border-green-100' : 'bg-orange-50 border border-orange-100'}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${result.canDiy ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                <i className={`fa-solid ${result.canDiy ? 'fa-house-circle-check' : 'fa-hand-dots'}`}></i>
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{result.canDiy ? 'ซ่อมเองได้ (DIY Friendly)' : 'แนะนำให้ส่งช่างผู้เชี่ยวชาญ'}</p>
                <p className="text-xs text-gray-500">{result.canDiy ? 'คุณสามารถลองแก้ไขเบื้องต้นเองได้ตามขั้นตอนข้างต้น' : 'เนื่องจากเป็นส่วนที่ต้องใช้ทักษะเฉพาะทางหรือเครื่องมือพิเศษ'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 flex justify-end gap-3">
        <button className="text-gray-500 hover:text-gray-700 text-sm font-bold flex items-center gap-2">
          <i className="fa-solid fa-share-nodes"></i> แชร์ผลลัพธ์
        </button>
        <button className="bg-blue-600 text-white px-6 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors flex items-center gap-2">
          <i className="fa-solid fa-map-location-dot"></i> ค้นหาร้านซ่อมใกล้คุณ
        </button>
      </div>
    </div>
  );
};

export default ResultCard;
