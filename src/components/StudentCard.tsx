/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student } from '../types';
import { User, Edit2, Trash2, Phone, Users as UserCircle, Star as StarIcon, ShieldCheck } from 'lucide-react';

interface StudentCardProps {
  key?: string;
  student: Student;
  badges?: string[];
  onEdit?: (student: Student) => void;
  onDelete?: (id: string) => void;
}

export function StudentCard({ student, badges = [], onEdit, onDelete }: StudentCardProps) {
  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-border-base hover:border-primary/30 transition-all group relative overflow-hidden flex flex-col h-full">
      {/* Decorative Geometry */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 -mr-12 -mt-12 rounded-full opacity-50 group-hover:scale-110 transition-transform" />
      
      <div className="relative z-10 flex-1">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-bg-base border border-border-base rounded-lg flex items-center justify-center text-primary font-black text-xl shadow-inner">
              {student.name.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-text-main leading-tight text-base">{student.name}</h3>
              <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-0.5 bg-primary/5 px-2 py-0.5 rounded-full inline-block">
                ID: {student.rollNo}
              </p>
            </div>
          </div>
          
          <div className="flex gap-1">
            {onEdit && (
              <button 
                onClick={() => onEdit(student)}
                className="p-1.5 text-text-muted hover:text-primary hover:bg-primary/5 rounded-md transition-colors"
              >
                <Edit2 size={12} />
              </button>
            )}
            {onDelete && (
              <button 
                onClick={() => onDelete(student.id)}
                className="p-1.5 text-text-muted hover:text-danger-base hover:bg-danger-base/5 rounded-md transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Badges Section */}
        {badges.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4 animate-in fade-in slide-in-from-left-2 duration-500">
            {badges.map(badge => (
              <div 
                key={badge} 
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                  badge === 'Star of the Month' 
                    ? 'bg-amber-50 text-amber-600 border-amber-200' 
                    : 'bg-indigo-50 text-indigo-600 border-indigo-200'
                }`}
              >
                {badge === 'Star of the Month' ? <StarIcon size={10} fill="currentColor" /> : <ShieldCheck size={10} />}
                {badge}
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2.5 border-t border-border-base pt-4">
          <div className="flex justify-between items-center text-[12px]">
            <span className="text-text-muted font-bold uppercase tracking-tighter">Father Name</span>
            <span className="text-text-main font-semibold">{student.fatherName || 'Not Set'}</span>
          </div>
          <div className="flex justify-between items-center text-[12px]">
            <span className="text-text-muted font-bold uppercase tracking-tighter">Contact</span>
            <div className="flex items-center gap-1.5 text-text-main font-bold">
              <Phone size={10} className="text-primary/40" />
              <span>{student.contact || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
