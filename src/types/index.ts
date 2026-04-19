/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  name: string;
  fatherName: string;
  rollNo: string;
  contact: string;
  photoUrl?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';

export interface AttendanceRecord {
  studentId: string;
  date: string; // ISO format
  status: AttendanceStatus;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  points: number;
  type: 'positive' | 'negative';
  remark: string;
  date: string;
}

export interface CleaningGroup {
  id: string;
  name: string;
  leaderId: string;
  memberIds: string[];
}

export interface CustomRole {
  id: string;
  name: string;
  studentId: string;
}

export interface Responsibilities {
  monitorId: string;
  voiceMonitorId: string;
  messageBuddyId: string;
  cleaningGroups: CleaningGroup[];
  customRoles?: CustomRole[];
}

export interface ActivityParticipation {
  id: string;
  activityName: string;
  date: string;
  points: number;
}

export interface Club {
  id: string;
  name: string;
  memberIds: string[];
  badge?: string;
  flagColor?: string;
  activities?: ActivityParticipation[];
}

export type TaskType = 'daily' | 'weekly' | 'monthly';
export type TaskStatus = 'completed' | 'pending';

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  date: string;
  assignedTo?: string; // Add this for individual student tracking
}

export interface AdminSettings {
  institutionName: string;
  logoUrl?: string;
  address: string;
}

export interface DashboardData {
  students: Student[];
  attendance: AttendanceRecord[];
  behavior: BehaviorRecord[];
  responsibilities: Responsibilities;
  clubs: Club[];
  tasks: Task[];
  settings: AdminSettings;
}
