import React, { useState, useCallback } from 'react';
import type { ExhibitionHall } from '@/types';
import { getCrowdLevelColor, getCrowdLevelLabel, getHallStatusLabel } from '@/utils';
import './FloorMap.scss';

interface FloorMapProps {
  halls: ExhibitionHall[];
  floor?: number;
  onHallClick?: (hall: ExhibitionHall) => void;
  onFloorChange?: (floor: number) => void;
  selectedHallId?: string;
}

export const FloorMap: React.FC<FloorMapProps> = ({
  halls,
  floor = 1,
  onHallClick,
  onFloorChange,
  selectedHallId,
}) => {
  const [hoveredHall, setHoveredHall] = useState<string | null>(null);
  
  const floorHalls = halls.filter(h => h.floor === floor);
  const availableFloors = [...new Set(halls.map(h => h.floor))].sort();
  
  const handleFloorClick = useCallback((f: number) => {
    onFloorChange?.(f);
    setHoveredHall(null);
  }, [onFloorChange]);

  const getHallStyle = (hall: ExhibitionHall): React.CSSProperties => {
    const baseColor = getCrowdLevelColor(hall.crowdLevel);
    const isHovered = hoveredHall === hall.id;
    const isSelected = selectedHallId === hall.id;
    
    return {
      left: hall.position.x,
      top: hall.position.y,
      width: hall.position.width,
      height: hall.position.height,
      backgroundColor: baseColor,
      opacity: hall.status === 'open' ? (isHovered || isSelected ? 0.9 : 0.7) : 0.4,
      transform: isHovered || isSelected ? 'scale(1.02)' : 'scale(1)',
      boxShadow: isHovered || isSelected 
        ? `0 0 20px ${baseColor}, 0 4px 12px rgba(0,0,0,0.4)`
        : '0 2px 8px rgba(0,0,0,0.3)',
    };
  };

  const getHoveredHall = () => {
    if (!hoveredHall) return null;
    return floorHalls.find(h => h.id === hoveredHall);
  };

  const hoveredHallData = getHoveredHall();

  return (
    <div className="floor-map card">
      <div className="floor-map__header">
        <h3 className="floor-map__title">展厅平面图</h3>
        <div className="floor-map__floors">
          {availableFloors.map(f => (
            <button
              key={f}
              type="button"
              className={`floor-map__floor-btn ${floor === f ? 'floor-map__floor-btn--active' : ''}`}
              onClick={() => handleFloorClick(f)}
            >
              {f}F
            </button>
          ))}
        </div>
      </div>
      
      <div className="floor-map__container">
        <div className="floor-map__svg-container">
          <svg viewBox="0 0 800 280" className="floor-map__bg">
            <rect x="30" y="30" width="740" height="220" rx="8" 
              fill="none" stroke="var(--border-color)" strokeWidth="2" strokeDasharray="8,4" />
            
            <line x1="400" y1="30" x2="400" y2="250" 
              stroke="var(--border-color)" strokeWidth="1" strokeDasharray="4,2" />
            
            <g transform="translate(720, 130)">
              <rect x="0" y="-20" width="30" height="40" rx="4" 
                fill="var(--bg-tertiary)" stroke="var(--border-color)" />
              <text x="15" y="5" textAnchor="middle" fill="var(--text-muted)" fontSize="10">入口</text>
            </g>
            
            <g transform="translate(360, 250)">
              <rect x="0" y="0" width="80" height="20" rx="4" 
                fill="var(--bg-tertiary)" stroke="var(--border-color)" />
              <text x="40" y="15" textAnchor="middle" fill="var(--text-muted)" fontSize="10">楼梯/电梯</text>
            </g>
          </svg>
          
          <div className="floor-map__halls">
            {floorHalls.map(hall => (
              <div
                key={hall.id}
                className={`floor-map__hall ${hall.status === 'open' ? '' : 'floor-map__hall--closed'}`}
                style={getHallStyle(hall)}
                onMouseEnter={() => setHoveredHall(hall.id)}
                onMouseLeave={() => setHoveredHall(null)}
                onClick={() => onHallClick?.(hall)}
              >
                <span className="floor-map__hall-name">{hall.name}</span>
                <span className="floor-map__hall-status">
                  {getCrowdLevelLabel(hall.crowdLevel)}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {hoveredHallData && (
          <div className="floor-map__tooltip">
            <div className="floor-map__tooltip-header">
              <strong>{hoveredHallData.name}</strong>
              <span 
                className="badge" 
                style={{ 
                  background: hoveredHallData.status === 'open' 
                    ? 'rgba(52, 168, 83, 0.2)' 
                    : 'rgba(95, 99, 104, 0.2)',
                  color: hoveredHallData.status === 'open' 
                    ? 'var(--color-success)' 
                    : 'var(--text-muted)'
                }}
              >
                {getHallStatusLabel(hoveredHallData.status)}
              </span>
            </div>
            <p className="floor-map__tooltip-desc">{hoveredHallData.description}</p>
            <div className="floor-map__tooltip-stats">
              <div className="floor-map__tooltip-stat">
                <span className="floor-map__tooltip-stat-label">当前客流</span>
                <span className="floor-map__tooltip-stat-value text-number">
                  {hoveredHallData.currentVisitors}/{hoveredHallData.maxCapacity}
                </span>
              </div>
              <div className="floor-map__tooltip-stat">
                <span className="floor-map__tooltip-stat-label">拥挤程度</span>
                <span 
                  className="floor-map__tooltip-stat-value"
                  style={{ color: getCrowdLevelColor(hoveredHallData.crowdLevel) }}
                >
                  {getCrowdLevelLabel(hoveredHallData.crowdLevel)}
                </span>
              </div>
              <div className="floor-map__tooltip-stat">
                <span className="floor-map__tooltip-stat-label">预计参观</span>
                <span className="floor-map__tooltip-stat-value">
                  {hoveredHallData.estimatedVisitTime}分钟
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="floor-map__legend">
        <div className="floor-map__legend-item">
          <span className="floor-map__legend-color" style={{ background: 'var(--color-crowd-low)' }}></span>
          <span className="floor-map__legend-label">舒适</span>
        </div>
        <div className="floor-map__legend-item">
          <span className="floor-map__legend-color" style={{ background: 'var(--color-crowd-medium)' }}></span>
          <span className="floor-map__legend-label">适中</span>
        </div>
        <div className="floor-map__legend-item">
          <span className="floor-map__legend-color" style={{ background: 'var(--color-crowd-high)' }}></span>
          <span className="floor-map__legend-label">拥挤</span>
        </div>
        <div className="floor-map__legend-item">
          <span className="floor-map__legend-color" style={{ background: 'var(--color-crowd-closed)', opacity: 0.4 }}></span>
          <span className="floor-map__legend-label">关闭/维护</span>
        </div>
      </div>
    </div>
  );
};
