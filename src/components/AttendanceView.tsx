/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, AttendanceRecord, AttendanceStatus } from '../types';
import { Check, X, Clock, Calendar as CalendarIcon } from 'lucide-react';

interface AttendanceViewProps {
  students: Student[];
  attendance: AttendanceRecord[];
  onUpdate: (records: AttendanceRecord[]) => void;
}

export function AttendanceView({ students, attendance, onUpdate }: AttendanceViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const getStatus = (studentId: string) => {
    return attendance.find(r => r.studentId === studentId && r.date === selectedDate)?.status;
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-border-base shadow-sm max-w-xs">
        <CalendarIcon className="text-primary" size={18} />
        <input 
          type="date" 
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="bg-transparent font-bold text-sm focus:outline-none"
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border-base overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-bg-base text-text-muted text-[11px] uppercase tracking-widest border-b border-border-base">
            <tr>
              <th className="px-6 py-3 font-bold">Student Name & Roll</th>
              <th className="px-6 py-3 font-bold text-center">Attendance Status</th>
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
                const status = getStatus(student.id);
                return (
                  <tr key={student.id} className="hover:bg-bg-base/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-text-main text-sm">{student.name}</p>
                      <p className="text-[10px] text-primary font-bold uppercase tracking-wider mt-0.5">#{student.rollNo}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-3">
                        <StatusButton 
                          icon={<Check size={16} />} 
                          label="Present" 
                          active={status === 'present'} 
                          color="indigo"
                          onClick={() => handleStatusChange(student.id, 'present')}
                        />
                        <StatusButton 
                          icon={<Clock size={16} />} 
                          label="Late" 
                          active={status === 'late'} 
                          color="yellow"
                          onClick={() => handleStatusChange(student.id, 'late')}
                        />
                        <StatusButton 
                          icon={<X size={16} />} 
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
      </div>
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
  color: 'indigo' | 'red' | 'yellow',
  onClick: () => void 
}) {
  const baseClasses = "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all border font-bold text-[10px] uppercase tracking-wider";
  const colors = {
    indigo: active ? "bg-primary text-white border-primary shadow-md" : "border-border-base text-text-muted hover:border-primary hover:text-primary bg-white",
    red: active ? "bg-danger-base text-white border-danger-base shadow-md" : "border-border-base text-text-muted hover:border-danger-base hover:text-danger-base bg-white",
    yellow: active ? "bg-amber-500 text-white border-amber-500 shadow-md" : "border-border-base text-text-muted hover:border-amber-500 hover:text-amber-500 bg-white",
  };

  return (
    <button onClick={onClick} className={`${baseClasses} ${colors[color]}`}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

