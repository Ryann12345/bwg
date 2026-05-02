import type { Exhibit } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let exhibitsData = [...mockData.exhibits];

export const exhibitApi = {
  getAllExhibits: () => request.get('/api/exhibits', () => [...exhibitsData]),

  getExhibitById: (id: string) =>
    request.get(`/api/exhibits/${id}`, () => {
      const exhibit = exhibitsData.find(e => e.id === id);
      if (!exhibit) throw new Error('展品不存在');
      return exhibit;
    }),

  getExhibitsByHall: (hallId: string) =>
    request.get(`/api/exhibits/hall/${hallId}`, () =>
      exhibitsData.filter(e => e.hallId === hallId)
    ),

  getHotExhibits: (limit?: number) =>
    request.get('/api/exhibits/hot', () => {
      const hotExhibits = exhibitsData
        .filter(e => e.isHot)
        .sort((a, b) => b.popularity - a.popularity);
      return limit ? hotExhibits.slice(0, limit) : hotExhibits;
    }),

  searchExhibits: (keyword: string) =>
    request.get('/api/exhibits/search', () =>
      exhibitsData.filter(
        e =>
          e.name.includes(keyword) ||
          e.description.includes(keyword)
      )
    ),

  resetMockData: () => {
    exhibitsData = [...mockData.exhibits];
    return request.get('/api/exhibits/reset', () => [...exhibitsData]);
  },
};
