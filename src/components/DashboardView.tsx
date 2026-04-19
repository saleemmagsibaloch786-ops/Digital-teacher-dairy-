/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DashboardData, Student } from '../types';
import { 
  Users, 
  CalendarCheck, 
  ShieldCheck, 
  Trophy, 
  Plus, 
  UserPlus,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface DashboardViewProps {
  data: DashboardData;
  onSetTab: (tab: string) => void;
  onUpdateRoles: (roles: DashboardData['responsibilities']) => void;
}

export function DashboardView({ data, onSetTab, onUpdateRoles }: DashboardViewProps) {
  const stats = [
    { label: 'Total Students', value: data.students.length, icon: Users, color: 'bg-primary' },
    { label: 'Today Absent', value: data.attendance.filter(r => r.date === new Date().toISOString().split('T')[0] && r.status === 'absent').length, icon: CalendarCheck, color: 'bg-danger-base' },
    { label: 'Behavior Score', value: '+4.5', icon: ShieldCheck, color: 'bg-accent' },
    { label: 'Active Clubs', value: data.clubs.length, icon: Trophy, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Stats Quick Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-border-base shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-white shadow-lg shadow-black/5`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-text-main">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions & Roles */}
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white p-8 rounded-xl border border-border-base shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                Quick Role Assignment
              </h3>
              <button 
                onClick={() => onSetTab('responsibilities')}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
              >
                Roles Hub <ArrowRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <QuickRoleSelector 
                 title="Voice Monitor" 
                 students={data.students} 
                 currentId={data.responsibilities.voiceMonitorId} 
                 onAssign={(id) => onUpdateRoles({ ...data.responsibilities, voiceMonitorId: id })}
               />
               <QuickRoleSelector 
                 title="Message Buddy" 
                 students={data.students} 
                 currentId={data.responsibilities.messageBuddyId} 
                 onAssign={(id) => onUpdateRoles({ ...data.responsibilities, messageBuddyId: id })}
               />
            </div>
          </section>

          {/* Cleaning Groups */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted">Cleaning Squads</h3>
              <button 
                onClick={() => onSetTab('responsibilities')}
                className="p-2 bg-text-main text-white rounded-lg hover:bg-black transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {data.responsibilities.cleaningGroups.length === 0 ? (
                <div className="col-span-full py-12 bg-white rounded-xl border border-dashed border-border-base text-center italic text-text-muted text-sm">
                  No cleaning groups assigned for this week.
                </div>
              ) : (
                data.responsibilities.cleaningGroups.map(group => {
                  const leader = data.students.find(s => s.id === group.leaderId);
                  return (
                    <div key={group.id} className="bg-white border border-border-base rounded-xl overflow-hidden shadow-sm group">
                      <div className="p-4 bg-bg-base border-b border-border-base flex justify-between items-center">
                        <span className="text-xs font-bold text-text-main uppercase tracking-widest">{group.name}</span>
                        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                      </div>
                      <div className="p-5 space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-md bg-primary text-white flex items-center justify-center text-xs font-black">L</div>
                          <div>
                            <p className="text-[10px] font-bold text-text-muted uppercase tracking-tight">Group Leader</p>
                            <p className="text-sm font-bold text-text-main">{leader?.name || 'Unassigned'}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-2">
                           {group.memberIds.map(id => {
                             const member = data.students.find(s => s.id === id);
                             return (
                               <span key={id} className="text-[10px] bg-bg-base text-text-main px-2 py-1 rounded-md font-bold uppercase border border-border-base group-hover:bg-white transition-colors">
                                 {member?.name.split(' ')[0]}
                               </span>
                             );
                           })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        {/* Recent Tasks Widget */}
        <div className="space-y-6">
           <section className="bg-primary-dark text-white p-6 rounded-xl shadow-lg border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 -mr-16 -mt-16 rounded-full" />
             <h3 className="text-xs font-bold uppercase tracking-widest text-white/50 mb-6 relative z-10">Pending Agenda</h3>
             <div className="space-y-4 relative z-10">
                {data.tasks.filter(t => t.status === 'pending').slice(0, 4).map(task => (
                  <div key={task.id} className="flex items-center gap-3 bg-white/5 p-3 rounded-lg hover:bg-white/10 transition-colors cursor-pointer">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span className="text-xs font-medium truncate">{task.title}</span>
                  </div>
                ))}
                {data.tasks.filter(t => t.status === 'pending').length === 0 && (
                   <p className="text-xs text-white/40 italic">All clear for now!</p>
                )}
             </div>
             <button 
               onClick={() => onSetTab('tasks')}
               className="w-full mt-6 py-2.5 bg-white text-primary-dark rounded-lg text-[11px] font-black uppercase tracking-widest hover:bg-white/90 transition-colors shadow-sm"
             >
               Manage Tasks
             </button>
           </section>

           <section className="bg-white p-6 rounded-xl border border-border-base shadow-sm">
             <h3 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4">Society Pulse</h3>
             <div className="flex flex-wrap gap-2">
               {data.clubs.map(club => (
                 <span key={club.id} className="text-[10px] font-bold bg-bg-base text-primary border border-primary/20 px-3 py-1.5 rounded-lg flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                   {club.name}
                 </span>
               ))}
               {data.clubs.length === 0 && <p className="text-[11px] text-text-muted italic">No active clubs yet.</p>}
             </div>
           </section>
        </div>
      </div>
    </div>
  );
}

function QuickRoleSelector({ 
  title, 
  students, 
  currentId, 
  onAssign 
}: { 
  title: string, 
  students: Student[], 
  currentId: string, 
  onAssign: (id: string) => void 
}) {
  const selected = students.find(s => s.id === currentId);

  return (
    <div className="p-4 bg-bg-base rounded-xl border border-border-base group hover:border-primary/40 transition-all">
       <div className="flex justify-between items-center mb-3">
         <span className="text-[11px] font-black text-text-main uppercase tracking-widest">{title}</span>
         {selected && <ShieldCheck className="text-primary" size={16} />}
       </div>
       <select 
         value={currentId}
         onChange={(e) => onAssign(e.target.value)}
         className="w-full p-2 bg-white border border-border-base rounded-lg text-xs font-bold text-text-main focus:ring-1 focus:ring-primary outline-none transition-shadow"
       >
         <option value="">Choose Student</option>
         {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
       </select>
       {selected && (
         <p className="mt-2 text-[10px] text-text-muted font-bold truncate">Current: {selected.name}</p>
       )}
    </div>
  );
}
