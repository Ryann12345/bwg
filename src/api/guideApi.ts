import type { Guide } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let guidesData = [...mockData.guides];

export const guideApi = {
  getAllGuides: () => request.get('/api/guides', () => [...guidesData]),

  getGuideById: (id: string) =>
    request.get(`/api/guides/${id}`, () => {
      const guide = guidesData.find(g => g.id === id);
      if (!guide) throw new Error('讲解员不存在');
      return guide;
    }),

  searchGuides: (keyword: string) =>
    request.get('/api/guides/search', () =>
      guidesData.filter(
        g =>
          g.name.includes(keyword) ||
          g.specialization.includes(keyword)
      )
    ),

  getGuidesBySpecialization: (specialization: string) =>
    request.get(`/api/guides/specialization/${specialization}`, () =>
      guidesData.filter(g => g.specialization.includes(specialization))
    ),

  resetMockData: () => {
    guidesData = [...mockData.guides];
    return request.get('/api/guides/reset', () => [...guidesData]);
  },
};
