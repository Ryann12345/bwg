import React, { useEffect, useState, useCallback } from 'react';
import { 
  hallApi, 
  exhibitApi, 
  routeApi, 
  tourSessionApi, 
  statisticsApi 
} from '@/api';
import type { 
  ExhibitionHall, 
  Exhibit, 
  RecommendedRoute, 
  TourSession, 
  Statistics 
} from '@/types';
import { StatCard, FloorMap } from '@/components';
import { useRefresh } from '@/contexts';
import { getCrowdLevelLabel, getCrowdLevelColor, formatTime } from '@/utils';
import './VisitorPage.scss';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal card confirm-modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h3>{title}</h3>
        </div>
        <div className="modal__body">
          <p>{message}</p>
        </div>
        <div className="modal__footer">
          <button className="btn btn-secondary" onClick={onCancel}>
            取消
          </button>
          <button className="btn btn-primary" onClick={onConfirm}>
            确认
          </button>
        </div>
      </div>
    </div>
  );
};

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  isVisible: boolean;
}

const Toast: React.FC<ToastProps> = ({ message, type, isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className={`toast toast--${type}`}>
      {message}
    </div>
  );
};

export const VisitorPage: React.FC = () => {
  const [halls, setHalls] = useState<ExhibitionHall[]>([]);
  const [exhibits, setExhibits] = useState<Exhibit[]>([]);
  const [routes, setRoutes] = useState<RecommendedRoute[]>([]);
  const [sessions, setSessions] = useState<TourSession[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFloor, setSelectedFloor] = useState(1);
  
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    session: TourSession | null;
  }>({ isOpen: false, session: null });
  
  const [toast, setToast] = useState<{
    isVisible: boolean;
    message: string;
    type: 'success' | 'error';
  }>({ isVisible: false, message: '', type: 'success' });
  
  const { refreshKey } = useRefresh();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      const [
        hallsResult,
        exhibitsResult,
        routesResult,
        sessionsResult,
        statsResult,
      ] = await Promise.all([
        hallApi.getAllHalls(),
        exhibitApi.getHotExhibits(5),
        routeApi.getAllRoutes(),
        tourSessionApi.getUpcomingSessions(),
        statisticsApi.getStatistics(),
      ]);

      if (hallsResult.success) setHalls(hallsResult.data);
      if (exhibitsResult.success) setExhibits(exhibitsResult.data);
      if (routesResult.success) setRoutes(routesResult.data);
      if (sessionsResult.success) setSessions(sessionsResult.data);
      if (statsResult.success) setStatistics(statsResult.data);
      
      setLoading(false);
    };

    fetchData();
  }, [refreshKey]);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ isVisible: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, isVisible: false }));
    }, 3000);
  }, []);

  const handleReserveClick = useCallback((session: TourSession) => {
    if (session.status === 'ended') {
      showToast('该场次已结束', 'error');
      return;
    }
    if (session.currentParticipants >= session.maxParticipants) {
      showToast('该场次已满员', 'error');
      return;
    }
    setConfirmModal({ isOpen: true, session });
  }, [showToast]);

  const handleConfirmReserve = useCallback(async () => {
    if (!confirmModal.session) return;
    
    const result = await tourSessionApi.joinSession(confirmModal.session.id);
    
    if (result.success) {
      setSessions(prev => 
        prev.map(s => 
          s.id === confirmModal.session!.id 
            ? { ...s, currentParticipants: s.currentParticipants + 1 }
            : s
        )
      );
      showToast('预约成功！', 'success');
    } else {
      showToast(result.message, 'error');
    }
    
    setConfirmModal({ isOpen: false, session: null });
  }, [confirmModal.session, showToast]);

  const getCrowdColorClass = (level: string) => {
    switch (level) {
      case 'low': return 'crowd-low';
      case 'medium': return 'crowd-medium';
      case 'high': return 'crowd-high';
      default: return 'crowd-closed';
    }
  };

  if (loading) {
    return (
      <div className="visitor-page loading">
        <div className="loading-spinner"></div>
        <p>正在加载数据...</p>
      </div>
    );
  }

  return (
    <div className="visitor-page">
      <div className="visitor-page__stats grid grid-4">
        <StatCard
          title="实时客流"
          value={statistics?.currentVisitors || 0}
          color="primary"
          subtitle={`今日累计: ${statistics?.totalVisitors || 0}人`}
          icon="👥"
        />
        <StatCard
          title="开放展厅"
          value={`${statistics?.openHalls || 0}/${statistics?.totalHalls || 0}`}
          color="success"
          subtitle={statistics?.openHalls === statistics?.totalHalls ? '全部开放' : '部分开放'}
          icon="🏛️"
        />
        <StatCard
          title="进行中讲解"
          value={statistics?.ongoingTours || 0}
          color="warning"
          subtitle="查看更多场次"
          icon="🎤"
        />
        <StatCard
          title="平均拥挤程度"
          value={getCrowdLevelLabel(statistics?.avgCrowdLevel || 'low')}
          color={
            statistics?.avgCrowdLevel === 'high' ? 'danger' :
            statistics?.avgCrowdLevel === 'medium' ? 'warning' : 'success'
          }
          icon="📊"
        />
      </div>

      <div className="visitor-page__main grid grid-2">
        <div className="visitor-page__map-section">
          <FloorMap 
            halls={halls} 
            floor={selectedFloor}
            onFloorChange={setSelectedFloor}
          />
        </div>

        <div className="visitor-page__right-panel">
          <div className="card">
            <div className="card-header">
              <h3>推荐参观路线</h3>
            </div>
            <div className="routes-list">
              {routes.map(route => (
                <div key={route.id} className={`route-item ${route.isHot ? 'route-item--hot' : ''}`}>
                  <div className="route-item__header">
                    <span className="route-item__name">{route.name}</span>
                    {route.isHot && <span className="badge badge-warning">热门</span>}
                  </div>
                  <p className="route-item__desc">{route.description}</p>
                  <div className="route-item__info">
                    <span className="route-item__time">⏱ {formatTime(route.estimatedTime)}</span>
                    <span className="route-item__halls">
                      {route.hallNames.slice(0, 3).join(' → ')}
                      {route.hallNames.length > 3 && ' ...'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="visitor-page__bottom grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3>即将开始的讲解</h3>
          </div>
          <div className="sessions-list">
            {sessions.map(session => (
              <div key={session.id} className="session-item">
                <div className="session-item__left">
                  <span className={`session-item__status badge ${
                    session.status === 'ongoing' ? 'badge-success' : 'badge-info'
                  }`}>
                    {session.status === 'ongoing' ? '进行中' : '即将开始'}
                  </span>
                  <span className="session-item__time">{session.startTime} - {session.endTime}</span>
                </div>
                <div className="session-item__middle">
                  <span className="session-item__hall">{session.hallName}</span>
                  <span className="session-item__guide">讲解员: {session.guideName}</span>
                </div>
                <div className="session-item__right">
                  <span className="session-item__participants text-number">
                    {session.currentParticipants}/{session.maxParticipants}人
                  </span>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReserveClick(session)}
                    disabled={
                      session.status === 'ended' || 
                      session.currentParticipants >= session.maxParticipants
                    }
                  >
                    {session.currentParticipants >= session.maxParticipants ? '已满' : '预约'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>热门展品</h3>
          </div>
          <div className="exhibits-grid">
            {exhibits.map(exhibit => (
              <div key={exhibit.id} className="exhibit-item">
                <div className="exhibit-item__image">
                  <img src={exhibit.imageUrl} alt={exhibit.name} />
                </div>
                <div className="exhibit-item__info">
                  <span className="exhibit-item__name">{exhibit.name}</span>
                  <span className="exhibit-item__age">{exhibit.age}</span>
                  <div className="exhibit-item__popularity">
                    <span className="exhibit-item__popularity-label">热度</span>
                    <div className="exhibit-item__popularity-bar">
                      <div 
                        className="exhibit-item__popularity-fill" 
                        style={{ width: `${exhibit.popularity}%` }}
                      ></div>
                    </div>
                    <span className="exhibit-item__popularity-value text-number">{exhibit.popularity}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="visitor-page__halls-list card">
        <div className="card-header">
          <h3>所有展厅状态</h3>
        </div>
        <div className="halls-grid grid grid-3">
          {halls.map(hall => (
            <div key={hall.id} className={`hall-card ${getCrowdColorClass(hall.crowdLevel)}`}>
              <div className="hall-card__header">
                <span className="hall-card__name">{hall.name}</span>
                <span className={`hall-card__status badge ${
                  hall.status === 'open' ? 'badge-success' : 
                  hall.status === 'maintenance' ? 'badge-warning' : 'badge-muted'
                }`}>
                  {hall.status === 'open' ? '开放' : hall.status === 'maintenance' ? '维护中' : '关闭'}
                </span>
              </div>
              <p className="hall-card__desc">{hall.description}</p>
              <div className="hall-card__stats">
                <div className="hall-card__stat">
                  <span className="hall-card__stat-label">当前客流</span>
                  <span className="hall-card__stat-value text-number">
                    {hall.currentVisitors}/{hall.maxCapacity}
                  </span>
                </div>
                <div className="hall-card__stat">
                  <span className="hall-card__stat-label">拥挤程度</span>
                  <span 
                    className="hall-card__stat-value"
                    style={{ color: getCrowdLevelColor(hall.crowdLevel) }}
                  >
                    {getCrowdLevelLabel(hall.crowdLevel)}
                  </span>
                </div>
                <div className="hall-card__stat">
                  <span className="hall-card__stat-label">预计参观</span>
                  <span className="hall-card__stat-value">{hall.estimatedVisitTime}分钟</span>
                </div>
              </div>
              <div className="hall-card__progress">
                <div 
                  className="hall-card__progress-fill"
                  style={{ 
                    width: `${Math.min((hall.currentVisitors / hall.maxCapacity) * 100, 100)}%`,
                    background: getCrowdLevelColor(hall.crowdLevel)
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title="确认预约"
        message={`确定要预约 "${confirmModal.session?.hallName}" 的讲解场次吗？\n讲解员：${confirmModal.session?.guideName}\n时间：${confirmModal.session?.startTime} - ${confirmModal.session?.endTime}`}
        onConfirm={handleConfirmReserve}
        onCancel={() => setConfirmModal({ isOpen: false, session: null })}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.isVisible}
      />
    </div>
  );
};
