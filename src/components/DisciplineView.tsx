/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, Task } from '../types';
import { Sparkles, Calendar as CalendarIcon, Droplets, Scissors, Shirt, Zap, Speaker, Users2, ShieldCheck } from 'lucide-react';

interface DisciplineViewProps {
  students: Student[];
  tasks: Task[];
  onUpdate: (tasks: Task[]) => void;
}

export function DisciplineView({ students, tasks, onUpdate }: DisciplineViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const hygieneMetrics = [
    { title: 'Neat Uniform', icon: <Shirt size={14} />, color: 'blue' },
    { title: 'Daily Bath', icon: <Droplets size={14} />, color: 'cyan' },
    { title: 'Brushed Teeth', icon: <Zap size={14} />, color: 'amber' },
    { title: 'Nails Cut', icon: <Scissors size={14} />, color: 'emerald' },
  ];

  const maintenanceMetrics = [
    { title: 'Silence Maintain', icon: <Speaker size={14} />, color: 'purple' },
    { title: 'Line Discipline', icon: <Users2 size={14} />, color: 'indigo' },
    { title: 'Time Punctual', icon: <Zap size={14} />, color: 'rose' },
  ];

  const allMetrics = [...hygieneMetrics, ...maintenanceMetrics];

  const getTaskStatus = (studentId: string, title: string) => {
    return tasks.find(t => 
      t.assignedTo === studentId && 
      t.title === title && 
      new Date(t.date).toISOString().split('T')[0] === selectedDate
    )?.status === 'completed';
  };

  const toggleHygiene = (studentId: string, title: string) => {
    const existingIndex = tasks.findIndex(t => 
      t.assignedTo === studentId && 
      t.title === title && 
      new Date(t.date).toISOString().split('T')[0] === selectedDate
    );

    const newTasks = [...tasks];
    if (existingIndex > -1) {
      newTasks.splice(existingIndex, 1);
    } else {
      newTasks.push({
        id: crypto.randomUUID(),
        title: title,
        type: 'daily',
        status: 'completed',
        date: new Date(selectedDate).toISOString(),
        assignedTo: studentId
      });
    }
    onUpdate(newTasks);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-border-base shadow-sm">
        <div className="flex items-center gap-4">
          <CalendarIcon className="text-primary" size={20} />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="font-black text-sm outline-none bg-primary/5 px-3 py-1.5 rounded-lg text-primary"
          />
        </div>
        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-500" size={18} />
          <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Personal Excellence Tracker</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border-base overflow-hidden">
        <div className="p-4 border-b border-border-base bg-bg-base/30">
          <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted">Personal & Behavioral Excellence</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bg-base text-text-muted text-[10px] uppercase tracking-widest border-b border-border-base">
              <tr>
                <th className="px-6 py-4 font-black">Student</th>
                {allMetrics.map(m => (
                  <th key={m.title} className="px-4 py-4 font-black text-center">{m.title}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-base">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={1 + allMetrics.length} className="px-6 py-20 text-center text-text-muted italic text-sm">
                    Register students to begin character appraisal.
                  </td>
                </tr>
              ) : (
                students.map(student => (
                  <tr key={student.id} className="hover:bg-bg-base/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-text-main text-sm">{student.name}</p>
                      <p className="text-[10px] text-primary/60 font-black uppercase tracking-tighter">#{student.rollNo}</p>
                    </td>
                    {allMetrics.map(m => (
                      <td key={m.title} className="px-4 py-4 text-center">
                        <button
                          onClick={() => toggleHygiene(student.id, m.title)}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all border-2 ${
                            getTaskStatus(student.id, m.title)
                              ? 'bg-primary border-primary text-white shadow-lg scale-110'
                              : 'bg-white border-border-base text-text-muted opacity-35 hover:opacity-100 hover:border-primary/50'
                          }`}
                        >
                          {m.icon}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
