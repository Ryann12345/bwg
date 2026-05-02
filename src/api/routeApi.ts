import type { RecommendedRoute } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let routesData = [...mockData.recommendedRoutes];

export const routeApi = {
  getAllRoutes: () => request.get('/api/routes', () => [...routesData]),

  getRouteById: (id: string) =>
    request.get(`/api/routes/${id}`, () => {
      const route = routesData.find(r => r.id === id);
      if (!route) throw new Error('路线不存在');
      return route;
    }),

  getHotRoutes: () =>
    request.get('/api/routes/hot', () =>
      routesData.filter(r => r.isHot)
    ),

  getRoutesByTime: (maxMinutes: number) =>
    request.get(`/api/routes/time/${maxMinutes}`, () =>
      routesData.filter(r => r.estimatedTime <= maxMinutes)
    ),

  createRoute: (route: Omit<RecommendedRoute, 'id'>) =>
    request.post('/api/routes', () => {
      const newRoute: RecommendedRoute = {
        ...route,
        id: `route-${Date.now()}`,
      };
      routesData.push(newRoute);
      return newRoute;
    }),

  updateRoute: (id: string, updates: Partial<Omit<RecommendedRoute, 'id'>>) =>
    request.put(`/api/routes/${id}`, () => {
      const index = routesData.findIndex(r => r.id === id);
      if (index === -1) throw new Error('路线不存在');
      
      routesData[index] = {
        ...routesData[index],
        ...updates,
      };
      return routesData[index];
    }),

  deleteRoute: (id: string) =>
    request.delete(`/api/routes/${id}`, () => {
      const index = routesData.findIndex(r => r.id === id);
      if (index === -1) throw new Error('路线不存在');
      routesData.splice(index, 1);
      return true;
    }),

  resetMockData: () => {
    routesData = [...mockData.recommendedRoutes];
    return request.get('/api/routes/reset', () => [...routesData]);
  },
};
