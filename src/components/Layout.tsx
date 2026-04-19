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
  X,
  LogIn
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './AuthProvider';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  institutionName?: string;
  teacherName?: string;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Profiles', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
  { id: 'discipline', label: 'Hygiene & Discipline', icon: ShieldCheck },
  { id: 'responsibilities', label: 'Responsibilities', icon: UserCog },
  { id: 'behavior', label: 'Behavior Tracking', icon: Star },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'reports', label: 'Reports & Stats', icon: FileBarChart },
  { id: 'settings', label: 'System Settings', icon: SettingsIcon },
];

export function Layout({ 
  children, 
  activeTab, 
  setActiveTab, 
  institutionName = 'Digital Diary Pro',
  teacherName = 'Class Teacher'
}: LayoutProps) {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const sidebarVariants = {
    open: { width: 260 },
    closed: { width: 84 }
  };

  const menuTransition = { type: 'spring', stiffness: 300, damping: 30 };

  return (
    <div className="min-h-screen bg-bg-base flex">
      {/* Sidebar */}
      <motion.aside 
        initial={isSidebarOpen ? 'open' : 'closed'}
        animate={isSidebarOpen ? 'open' : 'closed'}
        variants={sidebarVariants}
        transition={menuTransition}
        className="bg-primary-dark text-white flex flex-col fixed h-full z-20 shadow-[8px_0_24px_-10px_rgba(0,0,0,0.3)] border-r border-white/5"
      >
        {/* Toggle Button */}
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-20 bg-primary text-white p-1.5 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform z-30"
        >
          {isSidebarOpen ? <X size={12} /> : <Menu size={12} />}
        </button>

        <div className="p-6 flex items-center gap-3 h-20 overflow-hidden">
          <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-primary-dark font-black text-xl shadow-lg border-b-4 border-primary/20 shrink-0">
            T
          </div>
          <AnimatePresence>
            {isSidebarOpen && (
              <motion.h1 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-black text-[15px] tracking-[0.1em] uppercase text-white/95 whitespace-nowrap"
              >
                Teacher.Diary
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-4 mt-8 space-y-2 overflow-y-auto no-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center p-3.5 rounded-xl transition-all relative group h-12 ${
                activeTab === item.id 
                  ? 'bg-white/10 text-white shadow-inner' 
                  : 'text-white/40 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} className={`shrink-0 transition-transform ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="ml-4 truncate text-xs font-black uppercase tracking-widest whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="activePill"
                  className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        {/* User Profile in Sidebar Footer */}
        <div className="px-4 py-4 border-t border-white/5 space-y-4">
          <div className={`flex items-center gap-3 overflow-hidden ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 border border-white/5 overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] font-black">{teacherName[0]}</span>
              )}
            </div>
            {isSidebarOpen && (
              <div className="min-w-0">
                <p className="text-[10px] font-black text-white truncate uppercase tracking-tighter">{teacherName}</p>
                <p className="text-[8px] text-white/40 font-bold uppercase tracking-widest">Administrator</p>
              </div>
            )}
          </div>
          
          <button 
            onClick={logout}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all h-10 bg-white/5 hover:bg-danger-base/10 text-white/60 hover:text-danger-base group ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogIn size={16} className="rotate-180 transition-transform group-hover:-translate-x-1 shrink-0" />
            {isSidebarOpen && <span className="text-[10px] font-black uppercase tracking-widest">Log Out</span>}
          </button>
        </div>

        <motion.footer 
          animate={{ opacity: isSidebarOpen ? 0.4 : 0 }}
          className="p-8 mt-auto text-[10px] border-t border-white/5 leading-relaxed font-black uppercase tracking-tighter overflow-hidden"
        >
          <div className="whitespace-nowrap">
            v2.4.0 High Precision<br />
            &copy; 2024 Digital Diary Inc.
          </div>
        </motion.footer>
      </motion.aside>

      {/* Main Content */}
      <motion.main 
        initial={false}
        animate={{ 
          marginLeft: isSidebarOpen ? 260 : 84,
          paddingLeft: isSidebarOpen ? 40 : 60 
        }}
        transition={menuTransition}
        className="flex-1 p-10 min-h-screen"
      >
        <div className="max-w-7xl mx-auto">
          <header className="mb-8 pb-6 border-b border-border-base flex justify-between items-end">
            <div>
              <h2 className="text-sm font-bold text-primary uppercase tracking-[0.2em] mb-1">
                {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('-', ' ')}
              </h2>
              <div className="flex items-baseline gap-4">
                <h1 className="text-3xl font-black text-text-main tracking-tight">
                  {institutionName}
                </h1>
                <span className="text-text-muted/40 font-black text-xl">/</span>
                <span className="text-xl font-black text-text-muted/80 tracking-tighter uppercase">{teacherName}</span>
              </div>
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
      </motion.main>
    </div>
  );
}

