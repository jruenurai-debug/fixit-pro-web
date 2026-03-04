import React, { useState } from 'react';
import ImageUpload from './ImageUpload';
import { Report } from '../types';

interface ReportFormProps {
  onReportSubmit: (report: Omit<Report, 'id' | 'timestamp' | 'image_url'>, imageFile: File) => void;
  isLoading: boolean;
}

const ReportForm: React.FC<ReportFormProps> = ({ onReportSubmit, isLoading }) => {
  const [reporterName, setReporterName] = useState('');
  const [reporterType, setReporterType] = useState('นักเรียน');
  const [damageDetails, setDamageDetails] = useState('');
  const [damageLocation, setDamageLocation] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageSelected = (file: File | null) => {
    setImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reporterName || !damageDetails || !damageLocation || !imageFile) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วนและอัปโหลดรูปภาพ');
      return;
    }

    onReportSubmit({
      reporterName,
      reporterType,
      status: 'รอดำเนินการ',
      damageDetails,
      damageLocation,
    }, imageFile);

    // Reset form
    setReporterName('');
    setReporterType('นักเรียน');
    setDamageDetails('');
    setDamageLocation('');
    setImageFile(null);
    setPreviewUrl(null);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-6 sm:p-8 space-y-6 border border-gray-100">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">ชื่อผู้แจ้ง</label>
          <input
            type="text"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            placeholder="ระบุชื่อ-นามสกุล"
            className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700 ml-1">สถานะผู้แจ้ง</label>
          <select
            value={reporterType}
            onChange={(e) => setReporterType(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all bg-white"
          >
            <option value="นักเรียน">นักเรียน</option>
            <option value="ครู">ครู</option>
            <option value="บุคลากรอื่น ๆ">บุคลากรอื่น ๆ</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700 ml-1">ตำแหน่งของชำรุด</label>
        <input
          type="text"
          value={damageLocation}
          onChange={(e) => setDamageLocation(e.target.value)}
          placeholder="เช่น ห้องนั่งเล่น, ชั้น 2, บริเวณหน้าบ้าน"
          className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700 ml-1">รายละเอียดของชำรุด</label>
        <textarea
          value={damageDetails}
          onChange={(e) => setDamageDetails(e.target.value)}
          placeholder="อธิบายลักษณะความเสียหายเบื้องต้น"
          rows={3}
          className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-gray-700 ml-1">รูปภาพความเสียหาย</label>
        <ImageUpload previewUrl={previewUrl} onImageSelected={handleImageSelected} isLoading={isLoading} />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full py-4 rounded-2xl font-bold text-white transition-all transform active:scale-95 flex items-center justify-center gap-2 ${
          isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200'
        }`}
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            กำลังส่งข้อมูล...
          </>
        ) : (
          <>
            <i className="fa-solid fa-paper-plane"></i>
            ส่งข้อมูลแจ้งซ่อม
          </>
        )}
      </button>
    </form>
  );
};

export default ReportForm;
