
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <i className="fa-solid fa-wrench text-xl"></i>
          </div>
          <div>
            <h1 className="font-bold text-xl text-gray-900 leading-tight">FixIt Pro</h1>
            <p className="text-xs text-gray-500 font-medium">AI Damage Intelligence</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
