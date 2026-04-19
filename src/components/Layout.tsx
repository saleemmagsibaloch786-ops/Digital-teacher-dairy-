/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, 
  CalendarCheck2, 
  ShieldCheck, 
  UserCog, 
  Trophy, 
  CheckSquare, 
  Settings as SettingsIcon,
  LayoutDashboard,
  Star,
  FileBarChart,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  institutionName?: string;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Profiles', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
  { id: 'responsibilities', label: 'Responsibilities', icon: UserCog },
  { id: 'behavior', label: 'Behavior Tracking', icon: Star },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'reports', label: 'Reports & Stats', icon: FileBarChart },
  { id: 'settings', label: 'System Settings', icon: SettingsIcon },
];

export function Layout({ children, activeTab, setActiveTab, institutionName = 'Digital Diary Pro' }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-bg-base flex">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-60' : 'w-20'
        } bg-primary-dark text-white transition-all duration-300 flex flex-col fixed h-full z-20 shadow-xl`}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center text-primary-dark font-black text-lg shadow-sm border-b-2 border-primary/20">
            T
          </div>
          {isSidebarOpen && <h1 className="font-bold text-[15px] tracking-widest uppercase text-white/90">Teacher.Diary</h1>}
        </div>

        <nav className="flex-1 px-4 mt-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center p-3 rounded-lg transition-all text-sm font-medium ${
                activeTab === item.id 
                  ? 'bg-white/15 text-white' 
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={18} className="shrink-0" />
              {isSidebarOpen && <span className="ml-3 truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <footer className="p-6 mt-auto text-[11px] opacity-40 border-t border-white/10 leading-relaxed font-medium">
          v2.4.0 Powered by Storage<br />
          &copy; 2024 Digital Diary Inc.
        </footer>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-60' : 'ml-20'} p-8 lg:p-10`}>
        <div className="max-w-7xl mx-auto">
          <header className="mb-8 pb-6 border-b border-border-base flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-1">
                {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('-', ' ')}
              </h2>
              <h1 className="text-3xl font-black text-text-main tracking-tight">
                {institutionName}
              </h1>
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">{currentDate}</p>
              <div className="flex items-center justify-end gap-2 text-[10px] text-text-muted/60 font-bold uppercase tracking-widest">
                 <div className="w-2 h-2 rounded-full bg-accent" />
                 Academic Session 24-25
              </div>
            </div>
          </header>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

