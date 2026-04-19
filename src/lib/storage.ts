/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DashboardData } from '../types';

const STORAGE_KEY = 'digital_teacher_diary_data';

const initialData: DashboardData = {
  students: [],
  attendance: [],
  behavior: [],
  responsibilities: {
    monitorId: '',
    voiceMonitorId: '',
    messageBuddyId: '',
    cleaningGroups: [],
    customRoles: [],
  },
  clubs: [],
  tasks: [],
  settings: {
    institutionName: 'My Institution',
    address: '123 School Street, City',
  },
};

export const storage = {
  save: (data: DashboardData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  load: (): DashboardData => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : initialData;
  },
};
