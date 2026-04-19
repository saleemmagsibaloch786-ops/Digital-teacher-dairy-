/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student, Club } from '../types';
import { Trophy, Plus, Trash2, UserPlus } from 'lucide-react';

interface ClubsViewProps {
  students: Student[];
  clubs: Club[];
  onUpdate: (clubs: Club[]) => void;
}

export function ClubsView({ students, clubs, onUpdate }: ClubsViewProps) {
  const addClub = () => {
    const newClub: Club = {
      id: crypto.randomUUID(),
      name: 'New Club',
      memberIds: []
    };
    onUpdate([...clubs, newClub]);
  };

  const removeClub = (id: string) => {
    onUpdate(clubs.filter(c => c.id !== id));
  };

  const updateClub = (id: string, name: string) => {
    onUpdate(clubs.map(c => c.id === id ? { ...c, name } : c));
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
    <div className="space-y-8">
      <div className="flex justify-between items-center border-b border-border-base pb-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
          <Trophy size={18} className="text-primary" />
          Active Societies
        </h3>
        <button 
          onClick={addClub}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-primary-dark transition-all shadow-sm"
        >
          <Plus size={16} />
          Create Community
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {clubs.map(club => (
          <div key={club.id} className="bg-white p-6 rounded-xl border border-border-base shadow-sm hover:border-primary/20 transition-all">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/5 rounded-lg text-primary">
                  <Trophy size={20} />
                </div>
                <input 
                  value={club.name}
                  onChange={(e) => updateClub(club.id, e.target.value)}
                  className="text-lg font-bold bg-transparent border-none focus:outline-none text-text-main"
                />
              </div>
              <button 
                onClick={() => removeClub(club.id)}
                className="p-1.5 text-text-muted/40 hover:text-danger-base hover:bg-danger-base/5 rounded-md transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-widest flex items-center gap-2 border-b border-border-base/50 pb-2">
                <UserPlus size={12} />
                Manage Members
              </h4>
              <div className="flex flex-wrap gap-2">
                {students.map(student => {
                  const isMember = club.memberIds.includes(student.id);
                  return (
                    <button
                      key={student.id}
                      onClick={() => toggleMember(club.id, student.id)}
                      className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all border ${
                        isMember 
                        ? 'bg-primary text-white border-primary shadow-sm' 
                        : 'bg-white text-text-muted border-border-base hover:border-primary/40'
                      }`}
                    >
                      {student.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
        {clubs.length === 0 && (
          <div className="col-span-full py-24 text-center bg-white rounded-xl border border-border-base border-dashed">
            <p className="text-text-muted font-bold uppercase tracking-widest text-xs opacity-50">No groups formed yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

