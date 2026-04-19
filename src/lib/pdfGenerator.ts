/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { DashboardData } from '../types';
import { analyzePerformance } from './performance';

// Extend jsPDF with autotable plugin
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
    lastAutoTable: {
      finalY: number;
    };
  }
}

export async function generateFullReport(data: DashboardData) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const { settings, students, responsibilities, tasks, clubs } = data;
  const performanceStats = analyzePerformance(data);

  // Helper to add header
  const addHeader = (title: string) => {
    // Logo (if available) - handled via placeholder or standard text for now
    doc.setFontSize(22);
    doc.setTextColor(79, 70, 229); // Primary color
    doc.setFont('inter', 'bold');
    doc.text(settings.institutionName || 'Digital Teacher Diary', 105, 20, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Text muted
    doc.text(settings.address || 'Institution Address', 105, 26, { align: 'center' });

    doc.setDrawColor(226, 232, 240); // Border base
    doc.line(20, 32, 190, 32);

    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59); // Text main
    doc.text(title, 105, 42, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Report Generated On: ${new Date().toLocaleString()}`, 105, 48, { align: 'center' });
  };

  // Section 1: Students Dashboard & Performance
  addHeader('Student & Performance Directory');
  
  const studentRows = students.map(s => {
    const perf = performanceStats.find(p => p.studentId === s.id);
    return [
      s.rollNo,
      s.name,
      s.fatherName,
      `${perf?.attendanceRate}%`,
      `${perf?.taskCompletionRate}%`,
      perf?.badges.join(', ') || 'None'
    ];
  });

  doc.autoTable({
    startY: 55,
    head: [['ID', 'Name', 'Father Name', 'Attnd %', 'Task %', 'Achievements']],
    body: studentRows,
    theme: 'grid',
    headStyles: { fillStyle: 'F', fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { top: 60 }
  });

  // Section 2: Cleaning Groups & Responsibilities
  doc.addPage();
  addHeader('Cleaning Groups & Responsibilities');

  doc.setFontSize(12);
  doc.text('Key Appointments:', 20, 60);
  
  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || 'Unassigned';

  const roleRows = [
    ['Class Monitor', getStudentName(responsibilities.monitorId)],
    ['Voice Monitor', getStudentName(responsibilities.voiceMonitorId)],
    ['Message Buddy', getStudentName(responsibilities.messageBuddyId)]
  ];

  doc.autoTable({
    startY: 65,
    head: [['Role', 'Appointee']],
    body: roleRows,
    theme: 'plain',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255] }
  });

  doc.setFontSize(12);
  doc.text('Cleaning Groups ( squads ):', 20, doc.lastAutoTable.finalY + 15);

  const cleaningRows: any[] = [];
  responsibilities.cleaningGroups.forEach(group => {
    const leader = getStudentName(group.leaderId);
    const members = group.memberIds.map(id => getStudentName(id)).join(', ');
    cleaningRows.push([group.name, leader, members]);
  });

  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 20,
    head: [['Squad Name', 'Team Leader', 'Members List']],
    body: cleaningRows,
    theme: 'striped',
    headStyles: { fillColor: [16, 185, 129] } // Emerald active
  });

  // Section 3: Task Completion Status
  doc.addPage();
  addHeader('Classroom Task Inventory');

  const taskRows = tasks.map(t => [
    t.title,
    t.type.toUpperCase(),
    t.status === 'completed' ? 'DONE' : 'PENDING',
    new Date(t.date).toLocaleDateString()
  ]);

  doc.autoTable({
    startY: 55,
    head: [['Task Description', 'Cycle', 'Status', 'Date Logged']],
    body: taskRows,
    theme: 'grid',
    headStyles: { fillColor: [147, 51, 234] } // Purple
  });

  // Final Save
  doc.save(`Teacher_Diary_Report_${new Date().toISOString().split('T')[0]}.pdf`);
}
