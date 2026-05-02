import type { Schedule } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let schedulesData = [...mockData.schedules];

export const scheduleApi = {
  getAllSchedules: () => request.get('/api/schedules', () => [...schedulesData]),

  getScheduleById: (id: string) =>
    request.get(`/api/schedules/${id}`, () => {
      const schedule = schedulesData.find(s => s.id === id);
      if (!schedule) throw new Error('排班不存在');
      return schedule;
    }),

  getSchedulesByGuide: (guideId: string) =>
    request.get(`/api/schedules/guide/${guideId}`, () =>
      schedulesData.filter(s => s.guideId === guideId)
    ),

  getSchedulesByDate: (date: string) =>
    request.get(`/api/schedules/date/${date}`, () =>
      schedulesData.filter(s => s.date === date)
    ),

  getSchedulesByHall: (hallId: string) =>
    request.get(`/api/schedules/hall/${hallId}`, () =>
      schedulesData.filter(s => s.hallId === hallId)
    ),

  createSchedule: (schedule: Omit<Schedule, 'id'>) =>
    request.post('/api/schedules', () => {
      const newSchedule: Schedule = {
        ...schedule,
        id: `schedule-${Date.now()}`,
      };
      schedulesData.push(newSchedule);
      return newSchedule;
    }),

  updateSchedule: (id: string, updates: Partial<Omit<Schedule, 'id' | 'guideId'>>) =>
    request.put(`/api/schedules/${id}`, () => {
      const index = schedulesData.findIndex(s => s.id === id);
      if (index === -1) throw new Error('排班不存在');
      
      schedulesData[index] = {
        ...schedulesData[index],
        ...updates,
      };
      return schedulesData[index];
    }),

  deleteSchedule: (id: string) =>
    request.delete(`/api/schedules/${id}`, () => {
      const index = schedulesData.findIndex(s => s.id === id);
      if (index === -1) throw new Error('排班不存在');
      schedulesData.splice(index, 1);
      return true;
    }),

  resetMockData: () => {
    schedulesData = [...mockData.schedules];
    return request.get('/api/schedules/reset', () => [...schedulesData]);
  },
};
