/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, AttendanceRecord, AttendanceStatus } from '../types';
import { 
  Check, 
  X, 
  Clock, 
  Calendar as CalendarIcon, 
  UserMinus, 
  ChevronLeft, 
  ChevronRight,
  LayoutGrid,
  ClipboardCheck,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AttendanceViewProps {
  students: Student[];
  attendance: AttendanceRecord[];
  onUpdate: (records: AttendanceRecord[]) => void;
}

export function AttendanceView({ students, attendance, onUpdate }: AttendanceViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getStatus = (studentId: string, date: string) => {
    return attendance.find(r => r.studentId === studentId && r.date === date)?.status;
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    const existingIndex = attendance.findIndex(r => r.studentId === studentId && r.date === selectedDate);
    const newRecords = [...attendance];
    
    if (existingIndex > -1) {
      if (newRecords[existingIndex].status === status) {
        newRecords.splice(existingIndex, 1); // Toggle off
      } else {
        newRecords[existingIndex].status = status;
      }
    } else {
      newRecords.push({ studentId, date: selectedDate, status });
    }
    
    onUpdate(newRecords);
  };

  // Monthly Data Calculation
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const getStatsForDate = (dateStr: string) => {
    const dayRecords = attendance.filter(r => r.date === dateStr);
    const absentCount = dayRecords.filter(r => r.status === 'absent').length;
    const leaveCount = dayRecords.filter(r => r.status === 'leave').length;
    const totalAbsentRate = students.length > 0 ? (absentCount / students.length) * 100 : 0;
    
    return {
      absentCount,
      leaveCount,
      totalAbsentRate,
      isHighAbsence: totalAbsentRate > 25
    };
  };

  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex bg-white p-1 rounded-xl border border-border-base shadow-sm">
          <button 
            onClick={() => setViewMode('daily')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
              viewMode === 'daily' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-text-main'
            }`}
          >
            <ClipboardCheck size={14} />
            Daily Input
          </button>
          <button 
            onClick={() => setViewMode('monthly')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${
              viewMode === 'monthly' ? 'bg-primary text-white shadow-md' : 'text-text-muted hover:text-text-main'
            }`}
          >
            <LayoutGrid size={14} />
            Month View
          </button>
        </div>

        {viewMode === 'daily' && (
          <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-border-base shadow-sm self-start">
            <CalendarIcon className="text-primary" size={18} />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent font-bold text-sm focus:outline-none"
            />
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'daily' ? (
          <motion.div 
            key="daily"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white rounded-xl shadow-sm border border-border-base overflow-hidden"
          >
            <table className="w-full text-left">
              <thead className="bg-bg-base text-text-muted text-[11px] uppercase tracking-widest border-b border-border-base font-black">
                <tr>
                  <th className="px-6 py-4">Student Name & Roll</th>
                  <th className="px-6 py-4 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-base">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-6 py-16 text-center text-text-muted italic text-sm">
                      Add students first to take attendance.
                    </td>
                  </tr>
                ) : (
                  students.map(student => {
                    const status = getStatus(student.id, selectedDate);
                    return (
                      <tr key={student.id} className="hover:bg-bg-base/50 transition-colors group">
                        <td className="px-6 py-5">
                          <p className="font-black text-text-main text-sm mb-0.5">{student.name}</p>
                          <p className="text-[10px] text-primary/60 font-black uppercase tracking-[0.1em]">Roll: {student.rollNo}</p>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex justify-center flex-wrap gap-2">
                            <StatusButton 
                              icon={<Check size={14} />} 
                              label="Present" 
                              active={status === 'present'} 
                              color="indigo"
                              onClick={() => handleStatusChange(student.id, 'present')}
                            />
                            <StatusButton 
                              icon={<Clock size={14} />} 
                              label="Late" 
                              active={status === 'late'} 
                              color="yellow"
                              onClick={() => handleStatusChange(student.id, 'late')}
                            />
                            <StatusButton 
                              icon={<UserMinus size={14} />} 
                              label="Leave" 
                              active={status === 'leave'} 
                              color="purple"
                              onClick={() => handleStatusChange(student.id, 'leave')}
                            />
                            <StatusButton 
                              icon={<X size={14} />} 
                              label="Absent" 
                              active={status === 'absent'} 
                              color="red"
                              onClick={() => handleStatusChange(student.id, 'absent')}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </motion.div>
        ) : (
          <motion.div 
            key="monthly"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Monthly Calendar Header */}
            <div className="bg-white p-6 rounded-2xl border border-border-base shadow-lg flex items-center justify-between">
              <button 
                onClick={prevMonth}
                className="p-2 hover:bg-bg-base rounded-xl transition-colors text-text-muted hover:text-primary"
              >
                <ChevronLeft size={24} />
              </button>
              <h2 className="text-xl font-black text-text-main uppercase tracking-widest">
                {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <button 
                onClick={nextMonth}
                className="p-2 hover:bg-bg-base rounded-xl transition-colors text-text-muted hover:text-primary"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white p-6 rounded-3xl border border-border-base shadow-xl overflow-hidden">
              <div className="grid grid-cols-7 gap-4 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-4">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square opacity-0" />
                ))}
                
                {Array.from({ length: daysInMonth(currentMonth.getFullYear(), currentMonth.getMonth()) }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const stats = getStatsForDate(dateStr);
                  
                  return (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedDate(dateStr);
                        setViewMode('daily');
                      }}
                      key={day}
                      className={`relative aspect-square rounded-2xl border flex flex-col items-center justify-center transition-all ${
                        stats.isHighAbsence 
                          ? 'border-danger-base bg-danger-base/5 shadow-[0_0_20px_rgba(239,68,68,0.1)]' 
                          : 'border-border-base hover:border-primary/50'
                      }`}
                    >
                      <span className={`text-lg font-black mb-1 ${stats.isHighAbsence ? 'text-danger-base' : 'text-text-main'}`}>
                        {day}
                      </span>
                      
                      <div className="flex gap-1">
                        {stats.leaveCount > 0 && (
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                        )}
                        {stats.absentCount > 0 && (
                          <div className={`w-1.5 h-1.5 rounded-full ${stats.isHighAbsence ? 'bg-danger-base animate-pulse' : 'bg-red-300'}`} />
                        )}
                      </div>

                      {stats.isHighAbsence && (
                        <div className="absolute top-2 right-2 text-danger-base">
                          <AlertCircle size={10} strokeWidth={3} />
                        </div>
                      )}

                      {dateStr === new Date().toISOString().split('T')[0] && (
                        <div className="absolute -top-1 -left-1 bg-accent text-white text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter shadow-sm">
                          Today
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-6 justify-center text-[10px] font-black uppercase tracking-widest text-text-muted">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-danger-base" /> High Absence ({'>'}25%)
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-300" /> General Absence
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500" /> Leave Approved
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusButton({ 
  icon, 
  label, 
  active, 
  color, 
  onClick 
}: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  color: 'indigo' | 'red' | 'yellow' | 'purple',
  onClick: () => void 
}) {
  const baseClasses = "flex items-center gap-2 px-3 py-2 rounded-xl transition-all border font-black text-[10px] uppercase tracking-widest";
  const colors = {
    indigo: active ? "bg-primary text-white border-primary shadow-lg scale-105" : "border-border-base text-text-muted hover:border-primary hover:text-primary bg-white",
    red: active ? "bg-danger-base text-white border-danger-base shadow-lg scale-105" : "border-border-base text-text-muted hover:border-danger-base hover:text-danger-base bg-white",
    yellow: active ? "bg-amber-500 text-white border-amber-500 shadow-lg scale-105" : "border-border-base text-text-muted hover:border-amber-500 hover:text-amber-500 bg-white",
    purple: active ? "bg-purple-600 text-white border-purple-600 shadow-lg scale-105" : "border-border-base text-text-muted hover:border-purple-600 hover:text-purple-600 bg-white",
  };

  return (
    <button onClick={onClick} className={`${baseClasses} ${colors[color]}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

