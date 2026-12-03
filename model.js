export function buildTrip(entities, config) {
  function entity(id) {
    if (!entities[id]) throw new Error(`未知 entity：${id}`);
    return entities[id];
  }
  const dayIds = new Set([0]);
  const days = config.days.map(day => {
    if (dayIds.has(day.id)) throw new Error(`重复的行程日期 ID：${day.id}`);
    dayIds.add(day.id);
    const nodeIds = new Set();
    const locations = day.nodes.map(node => {
      if (!node.id || nodeIds.has(node.id)) throw new Error(`第 ${day.id} 天节点 ID 缺失或重复：${node.id}`);
      nodeIds.add(node.id);
      return { ...entity(node.entity), entityId: node.entity, nodeId: node.id,
        time: node.time || '时间待定', note: node.note, section: node.section };
    });
    const pairs = new Set();
    for (const transfer of day.transfers || []) {
      if (!nodeIds.has(transfer.from) || !nodeIds.has(transfer.to)) {
        throw new Error(`第 ${day.id} 天交通引用了不存在的节点：${transfer.from} → ${transfer.to}`);
      }
      const pair = JSON.stringify([transfer.from, transfer.to]);
      if (pairs.has(pair)) throw new Error(`第 ${day.id} 天交通重复：${transfer.from} → ${transfer.to}`);
      pairs.add(pair);
    }
    (day.alternatives || []).forEach((node, i) => {
      locations.push({ ...entity(node.entity), entityId: node.entity,
        nodeId: `alternative-${i}`, time: '—', note: node.note });
    });
    return { ...day, locations };
  });
  return { hotel: entity(config.hotel), days: [
    { id: 0, label: '总览', color: '#0071e3', locations: [] }, ...days
  ] };
}

export function getTransfer(day, from, to) {
  return (day.transfers || []).find(transfer => transfer.from === from && transfer.to === to && transfer.mode) || null;
}
