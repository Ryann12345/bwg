export type CrowdLevel = 'low' | 'medium' | 'high' | 'closed';
export type HallStatus = 'open' | 'closed' | 'maintenance';

export interface ExhibitionHall {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  floor: number;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  currentVisitors: number;
  maxCapacity: number;
  crowdLevel: CrowdLevel;
  status: HallStatus;
  theme: string;
  estimatedVisitTime: number;
  exhibits: Exhibit[];
}

export interface Exhibit {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  hallId: string;
  isHot: boolean;
  popularity: number;
  age: string;
}

export interface Guide {
  id: string;
  name: string;
  avatar: string;
  title: string;
  specialization: string;
  rating: number;
}

export interface TourSession {
  id: string;
  hallId: string;
  hallName: string;
  guideId: string;
  guideName: string;
  startTime: string;
  endTime: string;
  maxParticipants: number;
  currentParticipants: number;
  language: string;
  status: 'upcoming' | 'ongoing' | 'ended';
}

export interface Schedule {
  id: string;
  guideId: string;
  date: string;
  startTime: string;
  endTime: string;
  hallId: string;
  hallName: string;
  type: 'tour' | 'duty' | 'rest';
}

export interface RecommendedRoute {
  id: string;
  name: string;
  description: string;
  estimatedTime: number;
  hallOrder: string[];
  hallNames: string[];
  isHot: boolean;
}

export interface Statistics {
  totalVisitors: number;
  currentVisitors: number;
  openHalls: number;
  totalHalls: number;
  avgCrowdLevel: CrowdLevel;
  ongoingTours: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
  timestamp: number;
}

export type { CrowdLevel as CrowdLevelType, HallStatus as HallStatusType };
