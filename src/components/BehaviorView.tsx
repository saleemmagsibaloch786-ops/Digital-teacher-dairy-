/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, BehaviorRecord } from '../types';
import { Plus, Minus, User, MessageSquare } from 'lucide-react';

interface BehaviorViewProps {
  students: Student[];
  records: BehaviorRecord[];
  onAdd: (record: BehaviorRecord) => void;
}

export function BehaviorView({ students, records, onAdd }: BehaviorViewProps) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [remark, setRemark] = useState('');

  const handlePoint = (type: 'positive' | 'negative') => {
    if (!selectedStudentId) return;
    
    const record: BehaviorRecord = {
      id: crypto.randomUUID(),
      studentId: selectedStudentId,
      points: type === 'positive' ? 1 : -1,
      type,
      remark,
      date: new Date().toISOString()
    };
    
    onAdd(record);
    setRemark('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Recording Section */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-border-base">
          <h3 className="text-sm font-bold uppercase tracking-widest text-text-muted mb-6">Log Class Action</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase mb-2 ml-1">Student</label>
              <select 
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:outline-none focus:ring-1 focus:ring-primary text-sm font-medium"
              >
                <option value="">Select Student</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} (#{s.rollNo})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-text-muted uppercase mb-2 ml-1">Observation Remark</label>
              <textarea 
                placeholder="Ex: Active participation, late submission..."
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                className="w-full p-3 bg-bg-base border border-border-base rounded-lg h-24 focus:outline-none focus:ring-1 focus:ring-primary resize-none text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button 
                onClick={() => handlePoint('positive')}
                disabled={!selectedStudentId}
                className="flex items-center justify-center gap-2 bg-accent text-white p-2.5 rounded-lg hover:brightness-90 disabled:opacity-50 transition-all font-bold text-xs uppercase tracking-wider"
              >
                <Plus size={16} />
                Positive
              </button>
              <button 
                onClick={() => handlePoint('negative')}
                disabled={!selectedStudentId}
                className="flex items-center justify-center gap-2 bg-danger-base text-white p-2.5 rounded-lg hover:brightness-90 disabled:opacity-50 transition-all font-bold text-xs uppercase tracking-wider"
              >
                <Minus size={16} />
                Negative
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* History/Leaderboard Section */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-border-base overflow-hidden">
          <div className="p-4 bg-bg-base border-b border-border-base">
            <h3 className="text-xs font-bold uppercase tracking-widest text-text-muted">Behavior Activity Log</h3>
          </div>
          <div className="divide-y divide-border-base max-h-[600px] overflow-y-auto">
            {records.length === 0 ? (
              <div className="p-16 text-center text-text-muted/60 italic text-sm">
                <MessageSquare className="mx-auto mb-3 opacity-20" size={32} />
                <p>No activity recorded yet.</p>
              </div>
            ) : (
              records.slice().reverse().map(record => {
                const student = students.find(s => s.id === record.studentId);
                return (
                  <div key={record.id} className={`p-4 flex items-center justify-between border-l-4 ${
                    record.type === 'positive' ? 'border-l-accent' : 'border-l-danger-base'
                  } hover:bg-bg-base/30 transition-colors`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                        record.type === 'positive' ? 'bg-accent/10 text-accent' : 'bg-danger-base/10 text-danger-base'
                      }`}>
                        {record.type === 'positive' ? <Plus size={14} /> : <Minus size={14} />}
                      </div>
                      <div>
                        <p className="font-bold text-text-main text-sm">{student?.name || 'Unknown'}</p>
                        <p className="text-xs text-text-muted font-medium">{record.remark || 'Observation logged'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono font-bold text-sm ${
                        record.type === 'positive' ? 'text-accent' : 'text-danger-base'
                      }`}>
                        {record.points > 0 ? `+${record.points}` : record.points}.0
                      </p>
                      <p className="text-[10px] text-text-muted uppercase tracking-tighter font-bold">
                        {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

