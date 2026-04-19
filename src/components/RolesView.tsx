/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student, Responsibilities, CleaningGroup } from '../types';
import { Crown, Speaker, MessageCircle, Users2, ShieldCheck, Plus } from 'lucide-react';

interface RolesViewProps {
  students: Student[];
  roles: Responsibilities;
  onUpdate: (roles: Responsibilities) => void;
}

export function RolesView({ students, roles, onUpdate }: RolesViewProps) {
  const updateMainRole = (role: keyof Omit<Responsibilities, 'cleaningGroups'>, studentId: string) => {
    onUpdate({ ...roles, [role]: studentId });
  };

  const addCleaningGroup = () => {
    const newGroup: CleaningGroup = {
      id: crypto.randomUUID(),
      name: `Group ${roles.cleaningGroups.length + 1}`,
      leaderId: '',
      memberIds: []
    };
    onUpdate({ ...roles, cleaningGroups: [...roles.cleaningGroups, newGroup] });
  };

  const updateGroup = (groupId: string, updates: Partial<CleaningGroup>) => {
    onUpdate({
      ...roles,
      cleaningGroups: roles.cleaningGroups.map(g => g.id === groupId ? { ...g, ...updates } : g)
    });
  };

  return (
    <div className="space-y-8">
      {/* Primary Roles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RoleCard 
          icon={<Crown size={18} className="text-amber-500" />} 
          title="Class Monitor" 
          students={students}
          selectedId={roles.monitorId}
          onSelect={(id) => updateMainRole('monitorId', id)}
        />
        <RoleCard 
          icon={<Speaker size={18} className="text-purple-500" />} 
          title="Voice Monitor" 
          students={students}
          selectedId={roles.voiceMonitorId}
          onSelect={(id) => updateMainRole('voiceMonitorId', id)}
        />
        <RoleCard 
          icon={<MessageCircle size={18} className="text-primary" />} 
          title="Message Buddy" 
          students={students}
          selectedId={roles.messageBuddyId}
          onSelect={(id) => updateMainRole('messageBuddyId', id)}
        />
      </div>

      {/* Cleaning Groups */}
      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center border-b border-border-base pb-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
            <Users2 size={16} />
            Classroom Upkeep Groups
          </h3>
          <button 
            onClick={addCleaningGroup}
            className="flex items-center gap-2 bg-text-main text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-black transition-colors"
          >
            <Plus size={14} />
            Assign Group
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.cleaningGroups.map(group => (
            <div key={group.id} className="bg-white p-6 rounded-xl border border-border-base shadow-sm relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-24 h-24 bg-bg-base -mr-12 -mt-12 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
               <input 
                 value={group.name}
                 onChange={(e) => updateGroup(group.id, { name: e.target.value })}
                 className="text-base font-bold bg-transparent focus:outline-none mb-4 relative z-10 text-text-main"
               />
               
               <div className="space-y-4 relative z-10">
                 <div>
                   <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-2">Group Leader</label>
                   <select 
                     value={group.leaderId}
                     onChange={(e) => updateGroup(group.id, { leaderId: e.target.value })}
                     className="w-full p-2 bg-bg-base rounded-lg text-xs border border-transparent focus:border-primary outline-none font-medium"
                   >
                     <option value="">Choose Leader</option>
                     {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                   </select>
                 </div>
                 
                 <div>
                    <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest block mb-2">Team Members</label>
                    <div className="flex flex-wrap gap-2">
                      {students.map(s => (
                        <button
                          key={s.id}
                          onClick={() => {
                            const isMember = group.memberIds.includes(s.id);
                            const newMembers = isMember 
                              ? group.memberIds.filter(id => id !== s.id)
                              : [...group.memberIds, s.id];
                            updateGroup(group.id, { memberIds: newMembers });
                          }}
                          className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-tight transition-all border ${
                            group.memberIds.includes(s.id) 
                              ? 'bg-primary text-white border-primary shadow-sm' 
                              : 'bg-white text-text-muted border-border-base hover:border-primary/50'
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RoleCard({ 
  icon, 
  title, 
  students, 
  selectedId, 
  onSelect 
}: { 
  icon: React.ReactNode, 
  title: string, 
  students: Student[], 
  selectedId: string, 
  onSelect: (id: string) => void 
}) {
  const selectedStudent = students.find(s => s.id === selectedId);

  return (
    <div className="bg-white p-5 rounded-xl border border-border-base shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-bg-base rounded-lg">{icon}</div>
        <h4 className="text-xs font-bold uppercase tracking-widest text-text-muted">{title}</h4>
      </div>
      
      <select 
        value={selectedId}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:outline-none focus:ring-1 focus:ring-primary appearance-none text-xs font-bold text-text-main"
      >
        <option value="">No Assignment</option>
        {students.map(s => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      {selectedStudent && (
        <div className="mt-4 flex items-center gap-3 p-3 bg-primary/5 rounded-lg border border-primary/10">
           <ShieldCheck className="text-primary" size={16} />
           <div>
             <p className="text-[11px] font-black text-primary leading-tight uppercase tracking-tight">{selectedStudent.name}</p>
             <p className="text-[9px] text-primary/60 font-bold uppercase">Officially Active</p>
           </div>
        </div>
      )}
    </div>
  );
}

