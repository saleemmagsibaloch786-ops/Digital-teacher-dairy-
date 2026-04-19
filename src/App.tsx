/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { storage } from './lib/storage';
import { DashboardData, Student, AttendanceRecord, BehaviorRecord, Responsibilities, Club, Task } from './types';
import { Plus, Search, Trash2, Edit2, User, CheckSquare, LogIn } from 'lucide-react';
import { AttendanceView } from './components/AttendanceView';
import { BehaviorView } from './components/BehaviorView';
import { RolesView } from './components/RolesView';
import { ClubsView } from './components/ClubsView';
import { SettingsView } from './components/SettingsView';
import { DashboardView } from './components/DashboardView';
import { DisciplineView } from './components/DisciplineView';
import { StudentCard } from './components/StudentCard';
import { analyzePerformance, exportToLookerStudio } from './lib/performance';
import { generateFullReport } from './lib/pdfGenerator';
import { PhotoUpload } from './components/PhotoUpload';
import { useAuth } from './components/AuthProvider';

export default function App() {
  const { user, loading, signIn } = useAuth();
  const [data, setData] = useState<DashboardData>(storage.load());
  const [activeTab, setActiveTab] = useState('dashboard');

  const performanceStats = analyzePerformance(data);

  useEffect(() => {
    storage.save(data);
  }, [data]);

  const updateData = (updates: Partial<DashboardData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-border-base shadow-2xl p-8 text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
            <User className="text-primary" size={40} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-text-main tracking-tight mb-2">Teacher's Portal</h1>
            <p className="text-sm text-text-muted font-bold uppercase tracking-widest">Digital Diary Pro v2.4</p>
          </div>
          <div className="space-y-4">
            <p className="text-[13px] text-text-muted leading-relaxed font-medium">
              Welcome back, Teacher! Please sign in with your authorized Google account to access your classroom data and management tools.
            </p>
            <button 
              onClick={signIn}
              className="w-full flex items-center justify-center gap-3 bg-text-main text-white py-4 rounded-xl font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl group"
            >
              <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
              Sign In with Google
            </button>
          </div>
          <p className="text-[10px] text-text-muted/40 font-bold uppercase tracking-widest pt-4">
            Secure Institutional Access Only
          </p>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      institutionName={data.settings.institutionName}
      teacherName={user.displayName || 'Class Teacher'}
    >
      {activeTab === 'dashboard' && (
        <DashboardView 
          data={data} 
          onSetTab={setActiveTab}
          onUpdateRoles={(responsibilities) => updateData({ responsibilities })}
        />
      )}
      {activeTab === 'students' && (
        <StudentsView 
          students={data.students} 
          performanceStats={performanceStats}
          onAdd={(s) => updateData({ students: [...data.students, s] })} 
          onUpdate={(updatedStudent) => updateData({ 
            students: data.students.map(s => s.id === updatedStudent.id ? updatedStudent : s) 
          })}
          onDelete={(id) => updateData({ students: data.students.filter(s => s.id !== id) })} 
        />
      )}
      {activeTab === 'attendance' && (
        <AttendanceView 
          students={data.students} 
          attendance={data.attendance} 
          onUpdate={(attendance) => updateData({ attendance })} 
        />
      )}
      {activeTab === 'discipline' && (
        <DisciplineView 
          students={data.students} 
          tasks={data.tasks} 
          onUpdate={(tasks) => updateData({ tasks })} 
        />
      )}
      {activeTab === 'behavior' && (
        <BehaviorView 
          students={data.students} 
          records={data.behavior} 
          onAdd={(r) => updateData({ behavior: [...data.behavior, r] })} 
        />
      )}
      {activeTab === 'responsibilities' && (
        <RolesView 
          students={data.students} 
          roles={data.responsibilities} 
          onUpdate={(responsibilities) => updateData({ responsibilities })} 
        />
      )}
      {activeTab === 'clubs' && (
        <ClubsView 
          students={data.students} 
          clubs={data.clubs} 
          onUpdate={(clubs) => updateData({ clubs })} 
        />
      )}
      {activeTab === 'tasks' && (
        <TasksView 
          tasks={data.tasks} 
          onUpdate={(tasks) => updateData({ tasks })} 
        />
      )}
      {activeTab === 'settings' && (
        <SettingsView 
          settings={data.settings} 
          onUpdate={(settings) => updateData({ settings })} 
          onExport={() => exportToLookerStudio(data)}
          onGeneratePDF={() => generateFullReport(data, user?.displayName || 'Class Teacher')}
        />
      )}
      {activeTab === 'reports' && (
        <div className="bg-white p-12 rounded-xl border border-dashed border-border-base text-center">
          <p className="text-text-muted font-bold uppercase tracking-widest text-xs">Reports engine charging...</p>
        </div>
      )}
    </Layout>
  );
}

// Sub-views...

function StudentsView({ 
  students, 
  onAdd, 
  onUpdate,
  onDelete,
  performanceStats
}: { 
  students: Student[], 
  onAdd: (s: Student) => void, 
  onUpdate: (s: Student) => void,
  onDelete: (id: string) => void,
  performanceStats: any[]
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newStudent, setNewStudent] = useState<Partial<Student>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStudent.name && newStudent.rollNo) {
      onAdd({
        ...newStudent as Student,
        id: crypto.randomUUID()
      });
      setIsAdding(false);
      setNewStudent({});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search students..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors shadow-sm text-sm font-semibold"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl border border-border-base shadow-sm animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
              <div className="flex-shrink-0">
                <label className="block text-[10px] font-bold text-text-muted uppercase tracking-widest mb-2 text-center">Student Photo</label>
                <PhotoUpload 
                  onPhotoSelected={(url) => setNewStudent({...newStudent, photoUrl: url})}
                  currentPhotoUrl={newStudent.photoUrl}
                />
              </div>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    required
                    placeholder="Ex: Ahmed Ali" 
                    className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none text-sm"
                    value={newStudent.name || ''}
                    onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Roll / ID</label>
                  <input 
                    required
                    placeholder="Ex: 2024-001" 
                    className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none text-sm"
                    value={newStudent.rollNo || ''}
                    onChange={e => setNewStudent({...newStudent, rollNo: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Father's Name</label>
                  <input 
                    placeholder="Ex: Mohammad Ali" 
                    className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none text-sm"
                    value={newStudent.fatherName || ''}
                    onChange={e => setNewStudent({...newStudent, fatherName: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-text-muted uppercase tracking-widest ml-1">Contact</label>
                  <input 
                    placeholder="Ex: +92 300 1234567" 
                    className="w-full p-2.5 bg-bg-base border border-border-base rounded-lg focus:ring-1 focus:ring-primary outline-none text-sm"
                    value={newStudent.contact || ''}
                    onChange={e => setNewStudent({...newStudent, contact: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border-base">
              <button 
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-text-muted hover:bg-bg-base rounded-lg transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-shadow font-bold text-sm"
              >
                Add Member
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {students.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-xl border border-border-base border-dashed">
            <div className="w-16 h-16 bg-bg-base rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="text-text-muted/30" size={32} />
            </div>
            <p className="text-text-muted font-bold uppercase tracking-widest text-xs opacity-50">No students registered yet.</p>
          </div>
        ) : (
          students.map(student => (
            <StudentCard 
              key={student.id} 
              student={student} 
              badges={performanceStats.find(s => s.studentId === student.id)?.badges}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string, value?: string }) {
  return (
    <div className="flex justify-between items-center text-[13px]">
      <span className="text-text-muted font-medium">{label}</span>
      <span className="text-text-main font-semibold lowercase tracking-tight">{value || 'N/A'}</span>
    </div>
  );
}


function TasksView({ 
  tasks, 
  onUpdate 
}: { 
  tasks: Task[], 
  onUpdate: (tasks: Task[]) => void 
}) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [activeFilter, setActiveFilter] = useState<'daily'|'weekly'|'monthly'>('daily');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    const task: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle,
      type: activeFilter,
      status: 'pending',
      date: new Date().toISOString()
    };
    onUpdate([...tasks, task]);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    onUpdate(tasks.map(t => t.id === id ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));
  };

  const removeTask = (id: string) => {
    onUpdate(tasks.filter(t => t.id !== id));
  };

  const filteredTasks = tasks.filter(t => t.type === activeFilter);

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex bg-white p-1 rounded-xl border border-border-base shadow-sm">
        {(['daily', 'weekly', 'monthly'] as const).map(type => (
          <button
            key={type}
            onClick={() => setActiveFilter(type)}
            className={`flex-1 py-1.5 px-4 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeFilter === type ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-text-main'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <form onSubmit={addTask} className="relative">
        <input 
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder={`Add a ${activeFilter} task...`}
          className="w-full p-3 pr-16 bg-white border border-border-base rounded-xl shadow-sm focus:ring-1 focus:ring-primary outline-none font-medium text-sm"
        />
        <button 
          type="submit"
          className="absolute right-1.5 top-1.5 bottom-1.5 bg-primary text-white px-3.5 rounded-lg hover:bg-primary-dark transition-colors"
        >
          <Plus size={18} />
        </button>
      </form>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-xl border border-border-base italic text-text-muted text-sm">
            No {activeFilter} tasks yet.
          </div>
        ) : (
          filteredTasks.map(task => (
            <div 
              key={task.id} 
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                task.status === 'completed' ? 'bg-bg-base border-border-base' : 'bg-white border-border-base shadow-sm'
              }`}
            >
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => toggleTask(task.id)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                    task.status === 'completed' ? 'bg-accent border-accent text-white' : 'bg-white border-border-base hover:border-primary'
                  }`}
                >
                  {task.status === 'completed' && <CheckSquare size={14} />}
                </button>
                <span className={`text-sm font-medium ${task.status === 'completed' ? 'text-text-muted line-through' : 'text-text-main'}`}>
                  {task.title}
                </span>
              </div>
              <button 
                onClick={() => removeTask(task.id)}
                className="text-text-muted hover:text-danger-base p-1.5 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


