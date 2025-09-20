/**
 * Takes an array of items and assigns them to lanes based on start/end dates.
 * Items are assigned to lanes in a way that minimizes overlapping.
 * @returns an array of arrays containing items.
 */
function assignLanes(items) {
  const sortedItems = [...items].sort((a, b) => {
    const startDiff = new Date(a.start) - new Date(b.start);
    if (startDiff !== 0) return startDiff;
    return new Date(a.end) - new Date(b.end);
  });
  
  const lanes = [];

  function findAvailableLane(item) {
    const itemStart = new Date(item.start);
    
    for (let i = 0; i < lanes.length; i++) {
      const lane = lanes[i];
      const lastItemInLane = lane[lane.length - 1];
      const lastItemEnd = new Date(lastItemInLane.end);
      
      if (lastItemEnd < itemStart) {
        return i;
      }
    }
    
    return lanes.length;
  }

  for (const item of sortedItems) {
    const laneIndex = findAvailableLane(item);
    
    if (laneIndex === lanes.length) {
      lanes.push([item]);
    } else {
      lanes[laneIndex].push(item);
    }
  }
  
  return lanes;
}

export default assignLanes;
