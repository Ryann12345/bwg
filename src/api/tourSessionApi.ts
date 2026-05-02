import type { TourSession } from '@/types';
import { mockData } from '@/mock';
import { request } from './request';

let tourSessionsData = [...mockData.tourSessions];

export const tourSessionApi = {
  getAllSessions: () => request.get('/api/tour-sessions', () => [...tourSessionsData]),

  getSessionById: (id: string) =>
    request.get(`/api/tour-sessions/${id}`, () => {
      const session = tourSessionsData.find(s => s.id === id);
      if (!session) throw new Error('讲解场次不存在');
      return session;
    }),

  getSessionsByHall: (hallId: string) =>
    request.get(`/api/tour-sessions/hall/${hallId}`, () =>
      tourSessionsData.filter(s => s.hallId === hallId)
    ),

  getSessionsByGuide: (guideId: string) =>
    request.get(`/api/tour-sessions/guide/${guideId}`, () =>
      tourSessionsData.filter(s => s.guideId === guideId)
    ),

  getUpcomingSessions: () =>
    request.get('/api/tour-sessions/upcoming', () =>
      tourSessionsData.filter(s => s.status === 'upcoming' || s.status === 'ongoing')
    ),

  joinSession: (sessionId: string) =>
    request.put(`/api/tour-sessions/${sessionId}/join`, () => {
      const index = tourSessionsData.findIndex(s => s.id === sessionId);
      if (index === -1) throw new Error('讲解场次不存在');
      
      const session = tourSessionsData[index];
      if (session.currentParticipants >= session.maxParticipants) {
        throw new Error('该场次已满员');
      }
      if (session.status === 'ended') {
        throw new Error('该场次已结束');
      }

      tourSessionsData[index] = {
        ...session,
        currentParticipants: session.currentParticipants + 1,
      };
      return tourSessionsData[index];
    }),

  createSession: (session: Omit<TourSession, 'id'>) =>
    request.post('/api/tour-sessions', () => {
      const newSession: TourSession = {
        ...session,
        id: `session-${Date.now()}`,
      };
      tourSessionsData.push(newSession);
      return newSession;
    }),

  cancelSession: (id: string) =>
    request.delete(`/api/tour-sessions/${id}`, () => {
      const index = tourSessionsData.findIndex(s => s.id === id);
      if (index === -1) throw new Error('讲解场次不存在');
      tourSessionsData.splice(index, 1);
      return true;
    }),

  resetMockData: () => {
    tourSessionsData = [...mockData.tourSessions];
    return request.get('/api/tour-sessions/reset', () => [...tourSessionsData]);
  },
};
