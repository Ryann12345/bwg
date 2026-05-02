import React, { useEffect, useState } from 'react';
import { 
  hallApi, 
  guideApi, 
  scheduleApi, 
  statisticsApi 
} from '@/api';
import type { 
  ExhibitionHall, 
  Guide, 
  Schedule, 
  Statistics,
  HallStatus 
} from '@/types';
import { StatCard } from '@/components';
import { useRefresh } from '@/contexts';
import { getHallStatusLabel, getHallStatusColor, getScheduleTypeLabel, getScheduleTypeColor } from '@/utils';
import './AdminPage.scss';

interface EditingHall {
  id: string;
  maxCapacity: number;
  status: HallStatus;
}

interface EditingSchedule {
  guideId: string;
  date: string;
  startTime: string;
  endTime: string;
  hallId: string;
  type: 'tour' | 'duty' | 'rest';
}

export const AdminPage: React.FC = () => {
  const [halls, setHalls] = useState<ExhibitionHall[]>([]);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'halls' | 'schedules' | 'guides'>('halls');
  
  const [editingHall, setEditingHall] = useState<EditingHall | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [newSchedule, setNewSchedule] = useState<EditingSchedule>({
    guideId: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '12:00',
    hallId: '',
    type: 'tour',
  });
  
  const { triggerRefresh } = useRefresh();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      const [
        hallsResult,
        guidesResult,
        schedulesResult,
        statsResult,
      ] = await Promise.all([
        hallApi.getAllHalls(),
        guideApi.getAllGuides(),
        scheduleApi.getAllSchedules(),
        statisticsApi.getStatistics(),
      ]);

      if (hallsResult.success) setHalls(hallsResult.data);
      if (guidesResult.success) setGuides(guidesResult.data);
      if (schedulesResult.success) setSchedules(schedulesResult.data);
      if (statsResult.success) setStatistics(statsResult.data);
      
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleEditHall = (hall: ExhibitionHall) => {
    setEditingHall({
      id: hall.id,
      maxCapacity: hall.maxCapacity,
      status: hall.status,
    });
  };

  const handleSaveHall = async () => {
    if (!editingHall) return;
    
    const [capacityResult, statusResult] = await Promise.all([
      hallApi.updateHallCapacity(editingHall.id, editingHall.maxCapacity),
      hallApi.updateHallStatus(editingHall.id, editingHall.status),
    ]);

    if (capacityResult.success && statusResult.success) {
      const result = await hallApi.getAllHalls();
      if (result.success) setHalls(result.data);
      triggerRefresh();
    }
    
    setEditingHall(null);
  };

  const handleCreateSchedule = async () => {
    const hall = halls.find(h => h.id === newSchedule.hallId);
    
    const result = await scheduleApi.createSchedule({
      ...newSchedule,
      hallName: hall?.name || '',
    });

    if (result.success) {
      const schedulesResult = await scheduleApi.getAllSchedules();
      if (schedulesResult.success) setSchedules(schedulesResult.data);
    }
    
    setShowScheduleModal(false);
    setNewSchedule({
      guideId: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '12:00',
      hallId: '',
      type: 'tour',
    });
  };

  const handleDeleteSchedule = async (id: string) => {
    const result = await scheduleApi.deleteSchedule(id);
    if (result.success) {
      setSchedules(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleRefreshStats = async () => {
    const result = await statisticsApi.refreshStatistics();
    if (result.success) setStatistics(result.data);
  };

  if (loading) {
    return (
      <div className="admin-page loading">
        <div className="loading-spinner"></div>
        <p>正在加载管理后台数据...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">管理后台</h1>
        <button className="btn btn-secondary" onClick={handleRefreshStats}>
          🔄 刷新数据
        </button>
      </div>

      <div className="admin-page__stats grid grid-4">
        <StatCard
          title="总展厅数"
          value={statistics?.totalHalls || 0}
          color="primary"
          icon="🏛️"
        />
        <StatCard
          title="开放展厅"
          value={statistics?.openHalls || 0}
          color="success"
          icon="✅"
        />
        <StatCard
          title="讲解员数量"
          value={guides.length}
          color="info"
          icon="👨‍🏫"
        />
        <StatCard
          title="今日排班数"
          value={schedules.length}
          color="warning"
          icon="📅"
        />
      </div>

      <div className="admin-page__tabs card">
        <button
          className={`admin-page__tab ${activeTab === 'halls' ? 'admin-page__tab--active' : ''}`}
          onClick={() => setActiveTab('halls')}
        >
          🏛️ 展厅管理
        </button>
        <button
          className={`admin-page__tab ${activeTab === 'schedules' ? 'admin-page__tab--active' : ''}`}
          onClick={() => setActiveTab('schedules')}
        >
          📅 排班管理
        </button>
        <button
          className={`admin-page__tab ${activeTab === 'guides' ? 'admin-page__tab--active' : ''}`}
          onClick={() => setActiveTab('guides')}
        >
          👨‍🏫 讲解员管理
        </button>
      </div>

      <div className="admin-page__content">
        {activeTab === 'halls' && (
          <div className="card">
            <div className="card-header">
              <h3>展厅列表</h3>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>展厅名称</th>
                    <th>楼层</th>
                    <th>当前客流</th>
                    <th>最大容量</th>
                    <th>拥挤程度</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {halls.map(hall => (
                    <tr key={hall.id}>
                      <td>
                        <div className="table-cell--primary">
                          <span className="table-cell__title">{hall.name}</span>
                          <span className="table-cell__subtitle">{hall.theme}</span>
                        </div>
                      </td>
                      <td>{hall.floor}F</td>
                      <td>
                        <span className="text-number">{hall.currentVisitors}</span>
                      </td>
                      <td>
                        {editingHall?.id === hall.id ? (
                          <input
                            type="number"
                            className="input-inline"
                            value={editingHall.maxCapacity}
                            onChange={e => setEditingHall({
                              ...editingHall,
                              maxCapacity: parseInt(e.target.value) || 0,
                            })}
                          />
                        ) : (
                          <span className="text-number">{hall.maxCapacity}</span>
                        )}
                      </td>
                      <td>
                        <div className="progress-indicator">
                          <div 
                            className="progress-indicator__bar"
                            style={{ width: `${Math.min((hall.currentVisitors / hall.maxCapacity) * 100, 100)}%` }}
                          ></div>
                          <span className="progress-indicator__text">
                            {Math.round((hall.currentVisitors / hall.maxCapacity) * 100)}%
                          </span>
                        </div>
                      </td>
                      <td>
                        {editingHall?.id === hall.id ? (
                          <select
                            className="select-inline"
                            value={editingHall.status}
                            onChange={e => setEditingHall({
                              ...editingHall,
                              status: e.target.value as HallStatus,
                            })}
                          >
                            <option value="open">开放</option>
                            <option value="closed">关闭</option>
                            <option value="maintenance">维护中</option>
                          </select>
                        ) : (
                          <span 
                            className="badge"
                            style={{ 
                              background: `${getHallStatusColor(hall.status)}20`,
                              color: getHallStatusColor(hall.status),
                            }}
                          >
                            {getHallStatusLabel(hall.status)}
                          </span>
                        )}
                      </td>
                      <td>
                        {editingHall?.id === hall.id ? (
                          <div className="action-buttons">
                            <button className="btn btn-success btn-sm" onClick={handleSaveHall}>
                              保存
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setEditingHall(null)}>
                              取消
                            </button>
                          </div>
                        ) : (
                          <button 
                            className="btn btn-primary btn-sm"
                            onClick={() => handleEditHall(hall)}
                          >
                            编辑
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'schedules' && (
          <div className="card">
            <div className="card-header">
              <h3>排班列表</h3>
              <button className="btn btn-primary" onClick={() => setShowScheduleModal(true)}>
                + 新增排班
              </button>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>日期</th>
                    <th>时间</th>
                    <th>讲解员</th>
                    <th>展厅</th>
                    <th>类型</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map(schedule => (
                    <tr key={schedule.id}>
                      <td>{schedule.date}</td>
                      <td>
                        <span className="text-number">{schedule.startTime} - {schedule.endTime}</span>
                      </td>
                      <td>
                        <div className="table-cell--primary">
                          <span className="table-cell__title">
                            {guides.find(g => g.id === schedule.guideId)?.name || schedule.guideId}
                          </span>
                        </div>
                      </td>
                      <td>{schedule.hallName || '-'}</td>
                      <td>
                        <span 
                          className="badge"
                          style={{ 
                            background: `${getScheduleTypeColor(schedule.type)}20`,
                            color: getScheduleTypeColor(schedule.type),
                          }}
                        >
                          {getScheduleTypeLabel(schedule.type)}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteSchedule(schedule.id)}
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'guides' && (
          <div className="card">
            <div className="card-header">
              <h3>讲解员列表</h3>
            </div>
            <div className="guides-grid grid grid-3">
              {guides.map(guide => (
                <div key={guide.id} className="guide-card">
                  <div className="guide-card__header">
                    <img src={guide.avatar} alt={guide.name} className="guide-card__avatar" />
                    <div className="guide-card__info">
                      <span className="guide-card__name">{guide.name}</span>
                      <span className="guide-card__title">{guide.title}</span>
                    </div>
                  </div>
                  <div className="guide-card__specialization">
                    <span className="guide-card__label">专长领域</span>
                    <span className="guide-card__value">{guide.specialization}</span>
                  </div>
                  <div className="guide-card__rating">
                    <span className="guide-card__rating-text">评分</span>
                    <div className="guide-card__rating-stars">
                      {'★'.repeat(Math.floor(guide.rating))}
                      {'☆'.repeat(5 - Math.floor(guide.rating))}
                    </div>
                    <span className="guide-card__rating-value text-number">{guide.rating}</span>
                  </div>
                  <div className="guide-card__schedules">
                    <span className="guide-card__label">今日排班</span>
                    <span className="guide-card__value text-number">
                      {schedules.filter(s => s.guideId === guide.id).length} 项
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showScheduleModal && (
        <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
          <div className="modal card" onClick={e => e.stopPropagation()}>
            <div className="modal__header">
              <h3>新增排班</h3>
              <button className="modal__close" onClick={() => setShowScheduleModal(false)}>✕</button>
            </div>
            <div className="modal__body">
              <div className="form-group">
                <label className="form-label">选择讲解员</label>
                <select 
                  className="form-select"
                  value={newSchedule.guideId}
                  onChange={e => setNewSchedule({ ...newSchedule, guideId: e.target.value })}
                >
                  <option value="">请选择讲解员</option>
                  {guides.map(guide => (
                    <option key={guide.id} value={guide.id}>{guide.name} - {guide.title}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">日期</label>
                  <input 
                    type="date"
                    className="form-input"
                    value={newSchedule.date}
                    onChange={e => setNewSchedule({ ...newSchedule, date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">排班类型</label>
                  <select 
                    className="form-select"
                    value={newSchedule.type}
                    onChange={e => setNewSchedule({ ...newSchedule, type: e.target.value as 'tour' | 'duty' | 'rest' })}
                  >
                    <option value="tour">讲解</option>
                    <option value="duty">值班</option>
                    <option value="rest">休息</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">开始时间</label>
                  <input 
                    type="time"
                    className="form-input"
                    value={newSchedule.startTime}
                    onChange={e => setNewSchedule({ ...newSchedule, startTime: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">结束时间</label>
                  <input 
                    type="time"
                    className="form-input"
                    value={newSchedule.endTime}
                    onChange={e => setNewSchedule({ ...newSchedule, endTime: e.target.value })}
                  />
                </div>
              </div>
              {newSchedule.type !== 'rest' && (
                <div className="form-group">
                  <label className="form-label">分配展厅</label>
                  <select 
                    className="form-select"
                    value={newSchedule.hallId}
                    onChange={e => setNewSchedule({ ...newSchedule, hallId: e.target.value })}
                  >
                    <option value="">请选择展厅</option>
                    {halls.filter(h => h.status === 'open').map(hall => (
                      <option key={hall.id} value={hall.id}>{hall.name}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="modal__footer">
              <button className="btn btn-secondary" onClick={() => setShowScheduleModal(false)}>
                取消
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleCreateSchedule}
                disabled={!newSchedule.guideId}
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
