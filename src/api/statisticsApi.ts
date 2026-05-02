import type { Statistics, CrowdLevel } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';
import { hallApi } from './hallApi';
import { tourSessionApi } from './tourSessionApi';

let statisticsData = { ...mockData.statistics };

export const statisticsApi = {
  getStatistics: () => request.get('/api/statistics', () => ({ ...statisticsData })),

  refreshStatistics: async () => {
    const hallsResult = await hallApi.getAllHalls();
    const sessionsResult = await tourSessionApi.getUpcomingSessions();
    
    if (!hallsResult.success || !sessionsResult.success) {
      throw new Error('获取统计数据失败');
    }

    const halls = hallsResult.data;
    const sessions = sessionsResult.data;

    const openHalls = halls.filter(h => h.status === 'open').length;
    const currentVisitors = halls.reduce((sum, h) => sum + h.currentVisitors, 0);
    const ongoingTours = sessions.filter(s => s.status === 'ongoing').length;

    const avgRatio = openHalls > 0
      ? halls.filter(h => h.status === 'open').reduce((sum, h) => {
          return sum + (h.currentVisitors / h.maxCapacity);
        }, 0) / openHalls
      : 0;

    let avgCrowdLevel: CrowdLevel = 'low';
    if (openHalls === 0) {
      avgCrowdLevel = 'closed';
    } else if (avgRatio >= 0.9) {
      avgCrowdLevel = 'high';
    } else if (avgRatio >= 0.5) {
      avgCrowdLevel = 'medium';
    } else {
      avgCrowdLevel = 'low';
    }

    statisticsData = {
      ...statisticsData,
      currentVisitors,
      openHalls,
      avgCrowdLevel,
      ongoingTours,
    };

    return request.get('/api/statistics/refresh', () => ({ ...statisticsData }));
  },

  updateTotalVisitors: (increment: number) =>
    request.put('/api/statistics/total-visitors', () => {
      statisticsData.totalVisitors += increment;
      return { ...statisticsData };
    }),

  resetMockData: () => {
    statisticsData = { ...mockData.statistics };
    return request.get('/api/statistics/reset', () => ({ ...statisticsData }));
  },
};
