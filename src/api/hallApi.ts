import type { ExhibitionHall, HallStatus } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let hallsData = [...mockData.halls];

export const hallApi = {
  getAllHalls: () => request.get('/api/halls', () => [...hallsData]),

  getHallById: (id: string) => 
    request.get(`/api/halls/${id}`, () => {
      const hall = hallsData.find(h => h.id === id);
      if (!hall) throw new Error('展厅不存在');
      return hall;
    }),

  getHallsByFloor: (floor: number) =>
    request.get(`/api/halls/floor/${floor}`, () => 
      hallsData.filter(h => h.floor === floor)
    ),

  updateHallStatus: (id: string, status: HallStatus) =>
    request.put(`/api/halls/${id}/status`, () => {
      const index = hallsData.findIndex(h => h.id === id);
      if (index === -1) throw new Error('展厅不存在');
      hallsData[index] = {
        ...hallsData[index],
        status,
        crowdLevel: status === 'open' ? hallsData[index].crowdLevel : 'closed',
        currentVisitors: status === 'open' ? hallsData[index].currentVisitors : 0,
      };
      return hallsData[index];
    }),

  updateHallCapacity: (id: string, maxCapacity: number) =>
    request.put(`/api/halls/${id}/capacity`, () => {
      const index = hallsData.findIndex(h => h.id === id);
      if (index === -1) throw new Error('展厅不存在');
      
      const hall = hallsData[index];
      let crowdLevel = hall.crowdLevel;
      const ratio = hall.currentVisitors / maxCapacity;
      
      if (hall.status === 'open') {
        if (ratio >= 1) crowdLevel = 'high';
        else if (ratio >= 0.6) crowdLevel = 'medium';
        else crowdLevel = 'low';
      }

      hallsData[index] = {
        ...hall,
        maxCapacity,
        crowdLevel,
      };
      return hallsData[index];
    }),

  updateHallVisitors: (id: string, currentVisitors: number) =>
    request.put(`/api/halls/${id}/visitors`, () => {
      const index = hallsData.findIndex(h => h.id === id);
      if (index === -1) throw new Error('展厅不存在');
      
      const hall = hallsData[index];
      const clampedVisitors = Math.max(0, Math.min(currentVisitors, hall.maxCapacity));
      const ratio = clampedVisitors / hall.maxCapacity;
      
      let crowdLevel: typeof hall.crowdLevel = 'low';
      if (hall.status === 'open') {
        if (ratio >= 1) crowdLevel = 'high';
        else if (ratio >= 0.6) crowdLevel = 'medium';
        else crowdLevel = 'low';
      } else {
        crowdLevel = 'closed';
      }

      hallsData[index] = {
        ...hall,
        currentVisitors: clampedVisitors,
        crowdLevel,
      };
      return hallsData[index];
    }),

  resetMockData: () => {
    hallsData = [...mockData.halls];
    return request.get('/api/halls/reset', () => [...hallsData]);
  },
};
