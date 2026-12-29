import React from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Sidebar - Hidden on mobile, fixed on desktop */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-4 font-bold text-lg text-blue-600 border-b border-gray-100">SmartPark</div>
        <nav className="flex-1 p-4 space-y-2">
          <a href="/dashboard" className="block p-2 hover:bg-blue-50 rounded text-gray-700">Dashboard</a>
          <a href="/reserve" className="block p-2 hover:bg-blue-50 rounded text-gray-700">Reserve Parking</a>
          <a href="/quick" className="block p-2 hover:bg-blue-50 rounded text-gray-700">Quick Parking</a>
          <a href="/bookings" className="block p-2 hover:bg-blue-50 rounded text-gray-700">My Bookings</a>
          <a href="/vehicles" className="block p-2 hover:bg-blue-50 rounded text-gray-700">My Vehicles</a>
        </nav>
        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          User Profile
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 md:px-8 justify-between">
          <div className="font-semibold text-gray-800">Welcome, Student</div>
          <div className="md:hidden font-bold text-blue-600">SmartPark</div>
        </header>
        <main className="p-4 md:p-8 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
