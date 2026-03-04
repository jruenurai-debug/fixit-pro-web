
import React, { useRef, useState } from 'react';

interface ImageUploadProps {
  onImageSelected: (file: File | null) => void;
  isLoading: boolean;
  previewUrl: string | null;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, isLoading, previewUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelected(file);
      // Reset input value to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        capture="environment"
      />
      
      {!previewUrl ? (
        <button
          type="button"
          onClick={triggerFileInput}
          disabled={isLoading}
          className={`w-full aspect-video border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center gap-4 bg-gray-50 hover:bg-gray-100 transition-colors group ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <i className="fa-solid fa-camera text-2xl text-blue-600"></i>
          </div>
          <div className="text-center">
            <p className="text-gray-700 font-semibold text-lg">ถ่ายภาพหรือเลือกรูปสิ่งของที่เสียหาย</p>
            <p className="text-gray-400 text-sm">อัพโหลดไฟล์ JPG, PNG หรือใช้กล้อง</p>
          </div>
        </button>
      ) : (
        <div className="relative group overflow-hidden rounded-3xl shadow-xl">
          <img src={previewUrl} alt="Preview" className="w-full aspect-video object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={triggerFileInput}
              disabled={isLoading}
              className="bg-white text-gray-900 px-6 py-2 rounded-full font-bold shadow-lg hover:bg-blue-600 hover:text-white transition-colors flex items-center gap-2"
            >
              <i className="fa-solid fa-rotate"></i>
              เปลี่ยนรูปภาพ
            </button>
            <button
              type="button"
              onClick={() => onImageSelected(null)}
              disabled={isLoading}
              className="bg-white text-red-600 px-6 py-2 rounded-full font-bold shadow-lg hover:bg-red-600 hover:text-white transition-colors flex items-center gap-2"
            >
              <i className="fa-solid fa-trash"></i>
              ลบรูปภาพ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
