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
  hygieneScore: number;        // 0 to 100 (based on specific tasks)
  badges: string[];
}

/**
 * Calculates performance metrics for all students.
 */
export function analyzePerformance(data: DashboardData): PerformanceStats[] {
  const { students, attendance, behavior, tasks } = data;

  const hygieneKeywords = ['uniform', 'bath', 'teeth', 'nails', 'brush', 'dress', 'neat'];

  return students.map(student => {
    // 1. Attendance Rate
    const studentAttendance = attendance.filter(a => a.studentId === student.id);
    const totalDays = new Set(attendance.map(a => a.date)).size || 1;
    const presentDays = studentAttendance.filter(a => a.status === 'present').length;
    const attendanceRate = (presentDays / totalDays) * 100;

    // 2. Behavior Score
    const studentBehavior = behavior.filter(b => b.studentId === student.id);
    const behaviorScore = studentBehavior.reduce((acc, curr) => acc + curr.points, 0);

    // 3. Task Completion Rate & Hygiene
    const studentTasks = tasks.filter((t: any) => t.assignedTo === student.id);
    const completedTasks = studentTasks.filter(t => t.status === 'completed').length;
    const taskCompletionRate = studentTasks.length > 0 
      ? (completedTasks / studentTasks.length) * 100 
      : 100;

    // Hygiene calculation
    const hygieneTasks = studentTasks.filter(t => 
      hygieneKeywords.some(kw => t.title.toLowerCase().includes(kw))
    );
    const completedHygiene = hygieneTasks.filter(t => t.status === 'completed').length;
    const hygieneScore = hygieneTasks.length > 0 
      ? (completedHygiene / hygieneTasks.length) * 100 
      : 0;

    // 4. Badge Logic
    const badges: string[] = [];

    // 'Star of the Month' - Based on Performance (>90%)
    const overallScore = (attendanceRate + taskCompletionRate + (hygieneTasks.length > 0 ? hygieneScore : 100)) / 3;
    if (overallScore > 90) {
      badges.push('Star of the Month');
    }

    // 'Discipline Master' - Based on Behavior
    if (behaviorScore >= 10) {
      badges.push('Discipline Master');
    }

    // 'Hygiene Hero' - Special badge for hygiene tasks
    if (hygieneTasks.length >= 3 && hygieneScore === 100) {
      badges.push('Hygiene Hero');
    }

    return {
      studentId: student.id,
      name: student.name,
      rollNo: student.rollNo,
      attendanceRate: Math.round(attendanceRate),
      behaviorScore,
      taskCompletionRate: Math.round(taskCompletionRate),
      hygieneScore: Math.round(hygieneScore),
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
