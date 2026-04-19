/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Student, Responsibilities, CleaningGroup, CustomRole } from '../types';
import { Crown, Speaker, MessageCircle, Users2, ShieldCheck, Plus, Search, Trash2, UserPlus, Info } from 'lucide-react';

interface RolesViewProps {
  students: Student[];
  roles: Responsibilities;
  onUpdate: (roles: Responsibilities) => void;
}

function StudentAvatar({ student, size = 'sm' }: { student: Student, size?: 'sm' | 'md' }) {
  const dimensions = size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  const fontSize = size === 'sm' ? 'text-[8px]' : 'text-xs';

  return (
    <div className={`${dimensions} rounded-lg bg-primary text-white flex items-center justify-center font-black ${fontSize} overflow-hidden flex-shrink-0`}>
      {student.photoUrl ? (
        <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        student.name.charAt(0)
      )}
    </div>
  );
}

export function RolesView({ students, roles, onUpdate }: RolesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  const updateMainRole = (role: keyof Omit<Responsibilities, 'cleaningGroups' | 'customRoles'>, studentId: string) => {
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

  const addCustomRole = () => {
    const newRole: CustomRole = {
      id: crypto.randomUUID(),
      name: 'New Custom Duty',
      studentId: ''
    };
    onUpdate({ ...roles, customRoles: [...(roles.customRoles || []), newRole] });
  };

  const updateGroup = (groupId: string, updates: Partial<CleaningGroup>) => {
    onUpdate({
      ...roles,
      cleaningGroups: roles.cleaningGroups.map(g => g.id === groupId ? { ...g, ...updates } : g)
    });
  };

  const updateCustomRole = (id: string, updates: Partial<CustomRole>) => {
    onUpdate({
      ...roles,
      customRoles: (roles.customRoles || []).map(r => r.id === id ? { ...r, ...updates } : r)
    });
  };

  const removeCustomRole = (id: string) => {
    onUpdate({
      ...roles,
      customRoles: (roles.customRoles || []).filter(r => r.id !== id)
    });
  };

  const assignedStudentIds = useMemo(() => {
    const ids = new Set<string>();
    if (roles.monitorId) ids.add(roles.monitorId);
    if (roles.voiceMonitorId) ids.add(roles.voiceMonitorId);
    if (roles.messageBuddyId) ids.add(roles.messageBuddyId);
    roles.cleaningGroups.forEach(g => {
      if (g.leaderId) ids.add(g.leaderId);
      g.memberIds.forEach(id => ids.add(id));
    });
    (roles.customRoles || []).forEach(r => {
      if (r.studentId) ids.add(r.studentId);
    });
    return ids;
  }, [roles]);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.rollNo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  const getStudentNamesInGroup = (group: CleaningGroup) => {
    return [group.leaderId, ...group.memberIds].filter(Boolean);
  };

  const getStudentById = (id: string) => students.find(s => s.id === id);

  return (
    <div className="space-y-8 pb-20">
      {/* Search Header */}
      <div className="bg-white p-4 rounded-xl border border-border-base shadow-sm sticky top-0 z-20 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
          <input 
            type="text"
            placeholder="Search students to assign roles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-bg-base border border-transparent focus:border-primary/30 rounded-lg outline-none text-xs font-bold uppercase tracking-tight"
          />
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-primary" />
             <span className="text-[10px] font-black uppercase tracking-widest text-text-muted">Currently Occupied</span>
           </div>
           <div className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">
             {assignedStudentIds.size} / {students.length} Allocated
           </div>
        </div>
      </div>

      {/* Primary Roles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RoleCard 
          icon={<Crown size={18} className="text-amber-500" />} 
          title="Class Monitor" 
          students={filteredStudents}
          selectedId={roles.monitorId}
          onSelect={(id) => updateMainRole('monitorId', id)}
          assignedIds={assignedStudentIds}
        />
        <RoleCard 
          icon={<Speaker size={18} className="text-purple-500" />} 
          title="Voice Monitor" 
          students={filteredStudents}
          selectedId={roles.voiceMonitorId}
          onSelect={(id) => updateMainRole('voiceMonitorId', id)}
          assignedIds={assignedStudentIds}
        />
        <RoleCard 
          icon={<MessageCircle size={18} className="text-primary" />} 
          title="Message Buddy" 
          students={filteredStudents}
          selectedId={roles.messageBuddyId}
          onSelect={(id) => updateMainRole('messageBuddyId', id)}
          assignedIds={assignedStudentIds}
        />
      </div>

      {/* Custom Roles */}
      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center border-b border-border-base pb-4">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-text-muted flex items-center gap-2">
            <ShieldCheck size={16} />
            Specific Group Duties
          </h3>
          <button 
            onClick={addCustomRole}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-primary-dark transition-all shadow-md group"
          >
            <Plus size={14} className="group-hover:rotate-90 transition-transform" />
            Add Custom Duty
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(roles.customRoles || []).map(role => {
            const assignee = getStudentById(role.studentId);
            return (
              <div key={role.id} className="bg-white p-5 rounded-xl border border-border-base shadow-sm hover:shadow-md transition-all group">
                 <div className="flex justify-between items-start mb-4">
                   <input 
                     value={role.name}
                     onChange={(e) => updateCustomRole(role.id, { name: e.target.value })}
                     className="font-black text-sm text-text-main bg-transparent outline-none w-full mr-4 border-b border-dashed border-transparent focus:border-primary/30 py-1"
                     placeholder="Custom Role Title"
                   />
                   <button 
                     onClick={() => removeCustomRole(role.id)}
                     className="text-text-muted hover:text-danger-base opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                     <Trash2 size={16} />
                   </button>
                 </div>
                 <select 
                  value={role.studentId}
                  onChange={(e) => updateCustomRole(role.id, { studentId: e.target.value })}
                  className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:outline-none focus:ring-1 focus:ring-primary appearance-none text-[11px] font-black text-text-main uppercase tracking-tight mb-3"
                >
                  <option value="">Select Assignee</option>
                  {filteredStudents.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} {assignedStudentIds.has(s.id) && s.id !== role.studentId && '(Assigned)'}
                    </option>
                  ))}
                </select>

                {assignee && (
                  <div className="flex items-center gap-2 p-2 bg-primary/5 rounded-lg border border-primary/10 animate-in fade-in slide-in-from-top-1">
                     <StudentAvatar student={assignee} size="sm" />
                     <span className="text-[10px] font-black text-primary uppercase tracking-tight truncate">{assignee.name}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Cleaning Groups */}
      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center border-b border-border-base pb-4">
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-text-muted flex items-center gap-2">
            <Users2 size={16} />
            Classroom Upkeep Groups
          </h3>
          <button 
            onClick={addCleaningGroup}
            className="flex items-center gap-2 bg-text-main text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-md"
          >
            <Plus size={14} />
            New Group
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roles.cleaningGroups.map(group => {
            const leader = getStudentById(group.leaderId);
            return (
              <div key={group.id} className="bg-white p-6 rounded-2xl border border-border-base shadow-sm relative overflow-hidden group">
                 <div className="flex justify-between items-center mb-6">
                   <input 
                     value={group.name}
                     onChange={(e) => updateGroup(group.id, { name: e.target.value })}
                     className="text-lg font-black bg-transparent focus:outline-none relative z-10 text-text-main"
                   />
                   <button 
                     onClick={() => onUpdate({ ...roles, cleaningGroups: roles.cleaningGroups.filter(g => g.id !== group.id)})}
                     className="text-text-muted hover:text-danger-base opacity-0 group-hover:opacity-100 transition-opacity"
                   >
                     <Trash2 size={18} />
                   </button>
                 </div>
                 
                 <div className="space-y-6 relative z-10">
                   <div className="bg-bg-base p-4 rounded-xl border border-border-base">
                     <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-2 flex items-center gap-2">
                       <Crown size={12} className="text-amber-500" />
                       Group Leader
                     </label>
                     <select 
                       value={group.leaderId}
                       onChange={(e) => updateGroup(group.id, { leaderId: e.target.value })}
                       className="w-full p-2.5 bg-white rounded-lg text-[11px] border border-border-base focus:border-primary shadow-sm outline-none font-black uppercase mb-3"
                     >
                       <option value="">Choose Leader</option>
                       {filteredStudents.map(s => (
                         <option key={s.id} value={s.id}>
                           {s.name} {assignedStudentIds.has(s.id) && getStudentNamesInGroup(group).includes(s.id) === false && '(Busy)'}
                         </option>
                       ))}
                     </select>

                     {leader && (
                      <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-border-base shadow-sm animate-in zoom-in-95 duration-200">
                         <StudentAvatar student={leader} size="sm" />
                         <span className="text-[10px] font-black text-text-main uppercase tracking-tight">{leader.name}</span>
                      </div>
                     )}
                   </div>
                   
                   <div>
                      <label className="text-[10px] font-black text-text-muted uppercase tracking-widest block mb-3 flex items-center justify-between">
                        <span className="flex items-center gap-2"><UserPlus size={12} /> Team Members</span>
                        <span className="bg-bg-base px-2 py-0.5 rounded text-[9px]">{group.memberIds.length} Active</span>
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {filteredStudents.map(s => {
                          const isMember = group.memberIds.includes(s.id);
                          const isAssignedElsewhere = assignedStudentIds.has(s.id) && !isMember && group.leaderId !== s.id;
                          return (
                            <button
                              key={s.id}
                              onClick={() => {
                                const newMembers = isMember 
                                  ? group.memberIds.filter(id => id !== s.id)
                                  : [...group.memberIds, s.id];
                                updateGroup(group.id, { memberIds: newMembers });
                              }}
                              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight transition-all border ${
                                isMember 
                                  ? 'bg-primary text-white border-primary shadow-lg ring-2 ring-primary/20' 
                                  : isAssignedElsewhere
                                    ? 'bg-bg-base text-text-muted/50 border-transparent italic'
                                    : 'bg-white text-text-muted border-border-base hover:border-primary/50'
                              }`}
                            >
                              <div className={`w-4 h-4 rounded-full overflow-hidden flex-shrink-0 ${isMember ? 'bg-white/20' : 'bg-primary/10'}`}>
                                {s.photoUrl ? (
                                  <img src={s.photoUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-[6px]">
                                    {s.name.charAt(0)}
                                  </div>
                                )}
                              </div>
                              {s.name}
                            </button>
                          );
                        })}
                      </div>
                   </div>
                 </div>
              </div>
            );
          })}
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
  onSelect,
  assignedIds
}: { 
  icon: React.ReactNode, 
  title: string, 
  students: Student[], 
  selectedId: string, 
  onSelect: (id: string) => void,
  assignedIds: Set<string>
}) {
  const selectedStudent = students.find(s => s.id === selectedId);

  return (
    <div className="bg-white p-6 rounded-2xl border border-border-base shadow-sm relative overflow-hidden">
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2.5 bg-bg-base rounded-xl shadow-inner">{icon}</div>
        <h4 className="text-[11px] font-black uppercase tracking-[0.1em] text-text-main">{title}</h4>
      </div>
      
      <div className="relative z-10">
        <select 
          value={selectedId}
          onChange={(e) => onSelect(e.target.value)}
          className="w-full p-3 bg-bg-base border border-transparent focus:border-primary/30 rounded-xl outline-none appearance-none text-[11px] font-black text-text-main uppercase tracking-tight shadow-inner"
        >
          <option value="">No Assignment</option>
          {students.map(s => (
            <option key={s.id} value={s.id} className={assignedIds.has(s.id) && s.id !== selectedId ? 'opacity-30' : 'font-bold'}>
              {s.name} {assignedIds.has(s.id) && s.id !== selectedId && '(Busy)'}
            </option>
          ))}
        </select>

        {selectedStudent && (
          <div className="mt-4 flex items-center gap-3 p-3 bg-primary/5 rounded-xl border border-primary/10 animate-in fade-in slide-in-from-top-2">
             <StudentAvatar student={selectedStudent} size="md" />
             <div>
               <p className="text-[11px] font-black text-primary leading-tight uppercase tracking-tight">{selectedStudent.name}</p>
               <p className="text-[9px] text-primary/60 font-black uppercase tracking-widest mt-0.5">Duty Active</p>
             </div>
          </div>
        )}
      </div>
           
      {/* Background decoration */}
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/5 rounded-full pointer-events-none" />
    </div>
  );
}
