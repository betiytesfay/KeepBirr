"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import SideNav from "./_component/SideNav.jsx";
import DashboardHeader from "./_component/DashboardHeader.jsx";
import useStore from "../../store/useStore.js";

function DashboardLayout({ children }) {
  const router = useRouter();
  const setUser = useStore((state) => state.setUser);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("keepbirr_token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const savedUser = localStorage.getItem("keepbirr_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        // Ignore malformed cached user profile
      }
    }

    setIsCheckingAuth(false);
  }, [router, setUser]);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-gray-600">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 flex w-full max-w-full overflow-x-clip">
      {/* Desktop Fixed Left Sidebar */}
      {!isSidebarCollapsed && (
        <aside className="fixed top-0 left-0 md:w-64 hidden md:block h-screen bg-white z-40 border-r border-gray-200">
          <SideNav onToggleCollapse={() => setIsSidebarCollapsed(true)} />
        </aside>
      )}

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={() => setIsMobileNavOpen(false)}
          />

          {/* Drawer */}
          <div className="relative w-72 max-w-[80vw] h-full bg-white z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            <SideNav onClose={() => setIsMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 min-w-0 pt-16 min-h-screen flex flex-col bg-white w-full max-w-full overflow-x-clip transition-all duration-200 ${
          isSidebarCollapsed ? "md:ml-0" : "md:ml-64"
        }`}
      >
        <DashboardHeader
          onToggleMobileNav={() => setIsMobileNavOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleDesktopSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
        />
        <main className="flex-1 min-w-0 p-4 sm:p-5 lg:p-6 bg-[#f3fbf7] min-h-[calc(100vh-64px)] w-full max-w-full overflow-x-clip">
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;