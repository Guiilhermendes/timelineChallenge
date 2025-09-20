import React, { useState, useMemo, useCallback } from "react";

const Timeline = ({ items: initialItems }) => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [items, setItems] = useState(() => 
    initialItems.map(item => ({ ...item, laneId: null }))
  );
  const [editingItem, setEditingItem] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragStartDate, setDragStartDate] = useState(null);
  const [dropPreview, setDropPreview] = useState(null);
  
  const timelineData = useMemo(() => {
    const lanes = [];
    const itemsWithLanes = [...items];
    
    itemsWithLanes.forEach(item => {
      if (item.laneId !== null && item.laneId !== undefined) {
        while (lanes.length <= item.laneId) {
          lanes.push([]);
        }
        lanes[item.laneId].push(item);
      }
    });
    
    const unassignedItems = itemsWithLanes.filter(item => item.laneId === null || item.laneId === undefined);
    const sortedUnassigned = unassignedItems.sort((a, b) => {
      const startDiff = new Date(a.start) - new Date(b.start);
      if (startDiff !== 0) return startDiff;
      return new Date(a.end) - new Date(b.end);
    });
    
    function findAvailableLane(item) {
      const itemStart = new Date(item.start);
      
      for (let i = 0; i < lanes.length; i++) {
        const lane = lanes[i];
        if (lane.length === 0) {
          return i;
        }
        
        const canFit = lane.every(existingItem => {
          const existingEnd = new Date(existingItem.end);
          const existingStart = new Date(existingItem.start);
          return existingEnd < itemStart || new Date(item.end) < existingStart;
        });
        
        if (canFit) {
          return i;
        }
      }
      
      return lanes.length;
    }
    
    sortedUnassigned.forEach(item => {
      const laneIndex = findAvailableLane(item);
      
      if (laneIndex === lanes.length) {
        lanes.push([item]);
      } else {
        lanes[laneIndex].push(item);
      }
    });
    
    lanes.forEach(lane => {
      lane.sort((a, b) => new Date(a.start) - new Date(b.start));
    });
    
    const allDates = items.flatMap(item => {
      const [startYear, startMonth, startDay] = item.start.split('-').map(Number);
      const [endYear, endMonth, endDay] = item.end.split('-').map(Number);
      return [
        new Date(startYear, startMonth - 1, startDay),
        new Date(endYear, endMonth - 1, endDay)
      ];
    });
    
    const minDate = new Date(Math.min(...allDates));
    const maxDate = new Date(Math.max(...allDates));
    
    const paddedMinDate = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    const paddedMaxDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0); // Last day of month
    
    const totalDays = Math.ceil((paddedMaxDate - paddedMinDate) / (1000 * 60 * 60 * 24)) + 1;
    
    return {
      lanes,
      minDate: paddedMinDate,
      maxDate: paddedMaxDate,
      totalDays
    };
  }, [items]);
  
  const dateToPosition = (date) => {
    const [year, month, day] = date.split('-').map(Number);
    const dateObj = new Date(year, month - 1, day); // month is 0-indexed
    const daysDiff = (dateObj - timelineData.minDate) / (1000 * 60 * 60 * 24);
    return (daysDiff / timelineData.totalDays) * 100;
  };
  
  const getItemWidth = (start, end) => {
    const startPos = dateToPosition(start);
    const endPos = dateToPosition(end);
    return Math.max(endPos - startPos, 1); // Minimum 1% width
  };
  
  const formatDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };
  
  const monthMarkers = useMemo(() => {
    const markers = [];
    const current = new Date(timelineData.minDate);
    
    current.setDate(1);
    current.setHours(0, 0, 0, 0);
    
    while (current <= timelineData.maxDate) {
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const position = dateToPosition(dateStr);
      
      markers.push({
        position,
        label: current.toLocaleDateString('en-US', { 
          month: 'long',
          year: 'numeric'
        }),
        date: new Date(current)
      });
      
      current.setMonth(current.getMonth() + 1);
    }
    
    return markers;
  }, [timelineData, dateToPosition]);
  
  const handleZoomIn = () => setZoomLevel(prev => Math.min(1.5, prev + 0.25));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(0.5, prev - 0.25));
  
  const handleDragStart = useCallback((e, item) => {
    setDraggedItem(item);
    setDragStartDate(item.start);
    setDropPreview(null);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', '');
  }, []);
  
  const handleLaneDragOver = useCallback((e, laneIndex) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (!draggedItem) return;
    
    const laneRect = e.currentTarget.getBoundingClientRect();
    const timelineRect = e.currentTarget.closest('.timeline-content').getBoundingClientRect();
    
    const relativeX = (e.clientX - timelineRect.left) / zoomLevel;
    const timelineWidth = timelineRect.width / zoomLevel;
    const percentage = Math.max(0, Math.min(100, (relativeX / timelineWidth) * 100));
    
    setDropPreview({
      laneIndex,
      position: percentage
    });
  }, [draggedItem, zoomLevel]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleLaneDrop = useCallback((e, targetLaneIndex) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedItem) return;
    
    const laneRect = e.currentTarget.getBoundingClientRect();
    const timelineRect = e.currentTarget.closest('.timeline-content').getBoundingClientRect();
    
    const relativeX = (e.clientX - timelineRect.left) / zoomLevel;
    const timelineWidth = timelineRect.width / zoomLevel;
    const percentage = (relativeX / timelineWidth) * 100;
    
    const dayOffset = (percentage / 100) * timelineData.totalDays;
    const newStartDate = new Date(timelineData.minDate);
    newStartDate.setDate(newStartDate.getDate() + Math.round(dayOffset));
    
    const originalStart = new Date(dragStartDate);
    const originalEnd = new Date(draggedItem.end);
    const duration = Math.ceil((originalEnd - originalStart) / (1000 * 60 * 60 * 24));
    
    const newEndDate = new Date(newStartDate);
    newEndDate.setDate(newEndDate.getDate() + duration);
    
    const newStartStr = newStartDate.toISOString().split('T')[0];
    const newEndStr = newEndDate.toISOString().split('T')[0];
    
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === draggedItem.id 
          ? { ...item, start: newStartStr, end: newEndStr, laneId: targetLaneIndex }
          : item
      )
    );
    
    setDraggedItem(null);
    setDragStartDate(null);
    setDropPreview(null);
  }, [draggedItem, dragStartDate, zoomLevel, timelineData]);

  const handleDragLeave = useCallback((e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDropPreview(null);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (!draggedItem) return;
    
    setDraggedItem(null);
    setDragStartDate(null);
    setDropPreview(null);
  }, [draggedItem]);
  
  const handleDoubleClick = useCallback((item) => {
    setEditingItem(item.id);
  }, []);
  
  const handleNameChange = useCallback((itemId, newName) => {
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === itemId 
          ? { ...item, name: newName }
          : item
      )
    );
  }, []);
  
  const handleEditComplete = useCallback(() => {
    setEditingItem(null);
  }, []);
  
  return (
    <div className="timeline-container">
      {/* Header */}
      <div className="timeline-header">
        <div className="timeline-title">
          <h1>Project Timeline</h1>
          <p className="timeline-subtitle">
            {items.length} tasks across {timelineData.lanes.length} lanes • Drag to move • Double-click to edit
          </p>
        </div>
        <div className="timeline-controls">
          <button 
            onClick={handleZoomOut}
            disabled={zoomLevel <= 0.5}
            className="zoom-btn"
          >
            Zoom Out
          </button>
          <span className="zoom-level">{Math.round(zoomLevel * 100)}%</span>
          <button 
            onClick={handleZoomIn}
            disabled={zoomLevel >= 1.5}
            className="zoom-btn"
          >
            Zoom In
          </button>
        </div>
      </div>
      
      {/* Timeline Wrapper */}
      <div className="timeline-wrapper">
        <div className="timeline-content" style={{ transform: `scaleX(${zoomLevel})` }}>
          
          {/* Month Headers */}
          <div className="timeline-months">
            {monthMarkers.map((marker, index) => (
              <div
                key={index}
                className="month-marker"
                style={{ left: `${marker.position}%` }}
              >
                <div className="month-line"></div>
                <span className="month-label">{marker.label}</span>
              </div>
            ))}
          </div>
          
          {/* Timeline Lanes */}
          <div 
            className="timeline-lanes"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragLeave={handleDragLeave}
          >
            {timelineData.lanes.map((lane, laneIndex) => (
              <div 
                key={laneIndex} 
                className={`timeline-lane ${draggedItem ? 'drag-target' : ''}`}
                onDragOver={(e) => handleLaneDragOver(e, laneIndex)}
                onDrop={(e) => handleLaneDrop(e, laneIndex)}
              >
                {lane.map((item) => (
                  <div
                    key={item.id}
                    className={`timeline-item ${draggedItem?.id === item.id ? 'dragging' : ''}`}
                    style={{
                      left: `${dateToPosition(item.start)}%`,
                      width: `${getItemWidth(item.start, item.end)}%`
                    }}
                    title={`${item.name}\n${formatDate(item.start)} - ${formatDate(item.end)}\nDrag to move, Double-click to edit`}
                    draggable={true}
                    onDragStart={(e) => handleDragStart(e, item)}
                    onDoubleClick={() => handleDoubleClick(item)}
                  >
                    <div className="item-content">
                      {editingItem === item.id ? (
                        <input
                          type="text"
                          className="item-name-input"
                          defaultValue={item.name}
                          onBlur={(e) => {
                            handleNameChange(item.id, e.target.value);
                            handleEditComplete();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleNameChange(item.id, e.target.value);
                              handleEditComplete();
                            }
                            if (e.key === 'Escape') {
                              handleEditComplete();
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        <span className="item-name" title="Double-click to edit">
                          {item.name}
                        </span>
                      )}
                      <span className="item-dates">
                        {formatDate(item.start)} - {formatDate(item.end)}
                      </span>
                    </div>
                  </div>
                ))}
                
                {/* Drop Preview */}
                {dropPreview && dropPreview.laneIndex === laneIndex && draggedItem && (
                  <div
                    className="drop-preview"
                    style={{
                      left: `${dropPreview.position}%`,
                      width: `${getItemWidth(draggedItem.start, draggedItem.end)}%`
                    }}
                  >
                    <div className="preview-content">
                      {draggedItem.name}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="timeline-footer">
        <span>Timeline: {formatDate(timelineData.minDate.toISOString().split('T')[0])} - {formatDate(timelineData.maxDate.toISOString().split('T')[0])}</span>
      </div>
    </div>
  );
};

export default Timeline;
