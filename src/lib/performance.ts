/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DashboardData, Student, Task, BehaviorRecord } from '../types';

export interface PerformanceStats {
  studentId: string;
  name: string;
  rollNo: string;
  attendanceRate: number;      // 0 to 100
  behaviorScore: number;       // Net points
  taskCompletionRate: number;  // 0 to 100 
  badges: string[];
}

/**
 * Calculates performance metrics for all students.
 * This logic can be used for UI display and data export.
 */
export function analyzePerformance(data: DashboardData): PerformanceStats[] {
  const { students, attendance, behavior, tasks } = data;

  return students.map(student => {
    // 1. Attendance Rate
    const studentAttendance = attendance.filter(a => a.studentId === student.id);
    const totalDays = new Set(attendance.map(a => a.date)).size || 1;
    const presentDays = studentAttendance.filter(a => a.status === 'present').length;
    const attendanceRate = (presentDays / totalDays) * 100;

    // 2. Behavior Score
    const studentBehavior = behavior.filter(b => b.studentId === student.id);
    const behaviorScore = studentBehavior.reduce((acc, curr) => acc + curr.points, 0);

    // 3. Task Completion Rate
    // Note: Assuming tasks have a 'assignedTo' field for individual tracking
    // In current global task model, we'll treat all tasks as "class-wide" 
    // but for individual analysis we check if any task has specific student ID
    const studentTasks = tasks.filter((t: any) => t.assignedTo === student.id);
    const completedTasks = studentTasks.filter(t => t.status === 'completed').length;
    const taskCompletionRate = studentTasks.length > 0 
      ? (completedTasks / studentTasks.length) * 100 
      : 100; // Default to 100 if no tasks assigned

    // 4. Badge Logic
    const badges: string[] = [];

    // 'Star of the Month' - Based on Performance (>90%)
    // Average of Attendance and Task Rate
    const overallScore = (attendanceRate + taskCompletionRate) / 2;
    if (overallScore > 90) {
      badges.push('Star of the Month');
    }

    // 'Discipline Master' - Based on Excellent Behavior
    if (behaviorScore >= 10) {
      badges.push('Discipline Master');
    }

    return {
      studentId: student.id,
      name: student.name,
      rollNo: student.rollNo,
      attendanceRate: Math.round(attendanceRate),
      behaviorScore,
      taskCompletionRate: Math.round(taskCompletionRate),
      badges
    };
  });
}

/**
 * Formats performance data for Google Looker Studio export (Flat JSON/CSV format)
 */
export function exportToLookerStudio(data: DashboardData) {
  const stats = analyzePerformance(data);
  
  // Format as flat objects for easy ingestion
  const exportData = stats.map(s => ({
    'Student Name': s.name,
    'Roll Number': s.rollNo,
    'Attendance %': s.attendanceRate,
    'Behavior Net Points': s.behaviorScore,
    'Task Completion %': s.taskCompletionRate,
    'Earned Badges': s.badges.join(', '),
    'Data Refresh Date': new Date().toISOString().split('T')[0]
  }));

  const jsonString = JSON.stringify(exportData, null, 2);
  
  // Create download link
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `student_performance_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
}
