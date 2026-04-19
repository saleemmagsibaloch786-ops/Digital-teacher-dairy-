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

export async function generateFullReport(data: DashboardData, teacherName: string = 'Class Teacher') {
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

    doc.setFontSize(11);
    doc.setTextColor(30, 41, 59);
    doc.text(`Class Teacher: ${teacherName}`, 105, 32, { align: 'center' });

    doc.setDrawColor(226, 232, 240); // Border base
    doc.line(20, 35, 190, 35);

    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59); // Text main
    doc.text(title, 105, 45, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Report Generated On: ${new Date().toLocaleString()}`, 105, 51, { align: 'center' });
  };

  const addSignatureBlock = () => {
    const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 20 : 250;
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Ensure signature block isn't cut off at the bottom
    const sigY = finalY > pageHeight - 40 ? pageHeight - 40 : finalY;

    doc.setDrawColor(200, 200, 200);
    doc.line(20, sigY + 15, 80, sigY + 15);
    doc.line(130, sigY + 15, 190, sigY + 15);
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Class Teacher Signature', 50, sigY + 20, { align: 'center' });
    doc.text('Principal / Head Stamp', 160, sigY + 20, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.setFont('inter', 'bold');
    doc.text(teacherName, 50, sigY + 12, { align: 'center' });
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
      `${perf?.hygieneScore}%`,
      perf?.badges.join(', ') || 'None',
      s.photoUrl || '' 
    ];
  });

  doc.autoTable({
    startY: 55,
    head: [['ID', 'Name', 'Father Name', 'Attnd %', 'Task %', 'Hyg %', 'Badges', 'Avatar']],
    body: studentRows,
    theme: 'grid',
    headStyles: { 
      fillStyle: 'F', 
      fillColor: [79, 70, 229], 
      textColor: [255, 255, 255], 
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: {
      minCellHeight: 18,
      valign: 'middle',
      fontSize: 8
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 10, right: 10 },
    didDrawCell: (data: any) => {
      if (data.column.index === 7 && data.cell.text[0] && data.section === 'body') {
        const photoUrl = data.cell.text[0];
        if (photoUrl.startsWith('data:image')) {
          try {
            const padding = 2;
            const size = data.cell.height - (padding * 2);
            doc.addImage(photoUrl, 'JPEG', data.cell.x + padding, data.cell.y + padding, size, size);
          } catch (e) {
            console.error("Failed to add image to PDF", e);
          }
        }
      }
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 35 },
      2: { cellWidth: 35 },
      3: { cellWidth: 15, halign: 'center' },
      4: { cellWidth: 15, halign: 'center' },
      5: { cellWidth: 15, halign: 'center' },
      6: { cellWidth: 43 },
      7: { cellWidth: 20, cellPadding: 2, textColor: [255, 255, 255, 0], halign: 'center' } 
    }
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

  addSignatureBlock();

  // Final Save
  doc.save(`Teacher_Diary_Report_${new Date().toISOString().split('T')[0]}.pdf`);
}
