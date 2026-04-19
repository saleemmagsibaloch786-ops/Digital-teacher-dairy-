/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, Club, ActivityParticipation } from '../types';
import { Trophy, Plus, Trash2, UserPlus, Flag, Medal, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';

interface ClubsViewProps {
  students: Student[];
  clubs: Club[];
  onUpdate: (clubs: Club[]) => void;
}

export function ClubsView({ students, clubs, onUpdate }: ClubsViewProps) {
  const [selectedClubId, setSelectedClubId] = useState<string | null>(null);

  const addClub = () => {
    const newClub: Club = {
      id: crypto.randomUUID(),
      name: 'New Society',
      memberIds: [],
      badge: 'Gold Medal',
      flagColor: '#4F46E5',
      activities: []
    };
    onUpdate([...clubs, newClub]);
  };

  const removeClub = (id: string) => {
    onUpdate(clubs.filter(c => c.id !== id));
  };

  const updateClub = (id: string, updates: Partial<Club>) => {
    onUpdate(clubs.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const addActivity = (clubId: string) => {
    const newActivity: ActivityParticipation = {
      id: crypto.randomUUID(),
      activityName: 'Annual Meetup',
      date: new Date().toISOString().split('T')[0],
      points: 50
    };
    onUpdate(clubs.map(c => c.id === clubId ? { ...c, activities: [...(c.activities || []), newActivity] } : c));
  };

  const toggleMember = (clubId: string, studentId: string) => {
    onUpdate(clubs.map(c => {
      if (c.id === clubId) {
        const isMember = c.memberIds.includes(studentId);
        return {
          ...c,
          memberIds: isMember 
            ? c.memberIds.filter(id => id !== studentId)
            : [...c.memberIds, studentId]
        };
      }
      return c;
    }));
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-center border-b border-border-base pb-6">
        <div>
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-text-muted flex items-center gap-2">
            <Trophy size={18} className="text-primary" />
            Student Societies & Clubs
          </h3>
          <p className="text-[10px] text-text-muted/60 font-medium uppercase tracking-tight mt-1">Manage institutional groups and activity badges</p>
        </div>
        <button 
          onClick={addClub}
          className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-dark transition-all shadow-lg ring-4 ring-primary/10"
        >
          <Plus size={16} />
          Inaugurate Society
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {clubs.map(club => (
          <div key={club.id} className="bg-white rounded-3xl border border-border-base shadow-sm hover:shadow-xl transition-all overflow-hidden relative group">
            {/* Top Bar with Flag */}
            <div 
              className="h-2 w-full" 
              style={{ backgroundColor: club.flagColor || '#4F46E5' }} 
            />
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div 
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg"
                      style={{ backgroundColor: club.flagColor || '#4F46E5' }}
                    >
                      <Flag size={32} />
                    </div>
                    {club.badge && (
                      <div className="absolute -bottom-2 -right-2 bg-amber-400 text-amber-900 w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 border-white animate-bounce-slow">
                        <Medal size={16} />
                      </div>
                    )}
                  </div>
                  <div>
                    <input 
                      value={club.name}
                      onChange={(e) => updateClub(club.id, { name: e.target.value })}
                      className="text-xl font-black bg-transparent border-none focus:outline-none text-text-main leading-tight"
                    />
                    <div className="flex items-center gap-3 mt-2">
                       <div className="flex items-center gap-1.5 px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[9px] font-black uppercase tracking-widest border border-primary/20">
                         <Medal size={10} />
                         {club.badge || 'Elite Member'}
                       </div>
                       <div className="flex items-center gap-1.5 px-2 py-0.5 bg-bg-base text-text-muted rounded-full text-[9px] font-black uppercase tracking-widest border border-border-base">
                         <CheckCircle2 size={10} />
                         {club.memberIds.length} Recruits
                       </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                   <input 
                    type="color" 
                    value={club.flagColor || '#4F46E5'}
                    onChange={(e) => updateClub(club.id, { flagColor: e.target.value })}
                    className="w-8 h-8 rounded-lg overflow-hidden border-none p-0 cursor-pointer"
                   />
                   <button 
                    onClick={() => removeClub(club.id)}
                    className="p-2 text-text-muted/40 hover:text-danger-base hover:bg-danger-base/5 rounded-xl transition-all"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Members Section */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-text-muted uppercase tracking-widest flex items-center gap-2 border-b border-border-base pb-3">
                    <UserPlus size={14} />
                    Society Roll
                  </h4>
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {students.map(student => {
                      const isMember = club.memberIds.includes(student.id);
                      return (
                        <button
                          key={student.id}
                          onClick={() => toggleMember(club.id, student.id)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all border ${
                            isMember 
                            ? 'bg-primary text-white border-primary shadow-md' 
                            : 'bg-bg-base text-text-muted border-transparent hover:bg-border-base font-bold'
                          }`}
                        >
                          {student.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Activities Section */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-border-base pb-3">
                    <h4 className="text-[10px] font-black text-text-muted uppercase tracking-widest flex items-center gap-2">
                      <CalendarIcon size={14} />
                      Activity Log
                    </h4>
                    <button 
                      onClick={() => addActivity(club.id)}
                      className="text-primary hover:text-primary-dark transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {(club.activities || []).map(activity => (
                      <div key={activity.id} className="bg-bg-base p-3 rounded-xl border border-border-base flex justify-between items-center group/item">
                         <div>
                           <p className="text-[11px] font-black text-text-main uppercase leading-tight">{activity.activityName}</p>
                           <p className="text-[9px] text-text-muted font-bold mt-0.5">{activity.date}</p>
                         </div>
                         <div className="text-right">
                            <span className="text-[11px] font-black text-primary">+{activity.points} XP</span>
                         </div>
                      </div>
                    ))}
                    {(club.activities || []).length === 0 && (
                      <div className="py-8 text-center text-[10px] text-text-muted italic border-2 border-dashed border-border-base rounded-2xl">
                        No activity recorded yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Badge Customization */}
              <div className="mt-8 pt-6 border-t border-border-base flex items-center gap-4">
                 <label className="text-[10px] font-black text-text-muted uppercase tracking-widest">Society Achievement Tag:</label>
                 <input 
                  value={club.badge || ''}
                  onChange={(e) => updateClub(club.id, { badge: e.target.value })}
                  placeholder="e.g., Chess Champion"
                  className="flex-1 bg-bg-base border border-transparent focus:border-primary/30 rounded-lg px-3 py-1.5 text-[11px] font-bold outline-none"
                 />
              </div>
            </div>
          </div>
        ))}
        {clubs.length === 0 && (
          <div className="col-span-full py-32 text-center bg-white rounded-3xl border-2 border-border-base border-dashed">
            <div className="w-20 h-20 bg-bg-base rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="text-text-muted/20" size={40} />
            </div>
            <p className="text-text-muted font-black uppercase tracking-[0.3em] text-[10px]">Societies Waiting to be formed</p>
          </div>
        )}
      </div>
    </div>
  );
}

