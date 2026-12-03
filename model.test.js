import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTrip, getTransfer } from './model.js';

const entities = JSON.parse(readFileSync(new URL('./data/entities.json', import.meta.url)));
const itinerary = JSON.parse(readFileSync(new URL('./data/itinerary.json', import.meta.url)));

test('完整行程：所有地点引用、节点、分段交通与备选均可解析', () => {
  const trip = buildTrip(entities, itinerary);
  assert.equal(trip.days.length, 6);
  for (const day of trip.days.slice(1)) {
    assert.equal(day.locations.length, day.nodes.length + day.alternatives.length);
    for (const location of day.locations) {
      assert.ok(Number.isFinite(location.lat) && Number.isFinite(location.lng));
      assert.ok(location.name && location.nodeId);
    }
    for (let i = 0; i < day.nodes.length - 1; i++) {
      const transfer = getTransfer(day, day.nodes[i].id, day.nodes[i + 1].id);
      assert.ok(transfer, `${day.id}: ${day.nodes[i].id} → ${day.nodes[i + 1].id}`);
      assert.ok(transfer.description && transfer.cost);
    }
  }
  for (const entity of Object.values(entities)) {
    assert.ok(!('time' in entity) && !('nextCommute' in entity) && !('nextCost' in entity));
  }
});

test('修改一次 entity 同步所有引用，重复到访和节点间交通各自独立', () => {
  const changed = structuredClone(entities);
  changed['the-star'].name = '更新后的酒店';
  changed['the-star'].lat = -33.8;
  const trip = buildTrip(changed, itinerary);
  const visits = trip.days.flatMap(day => day.locations.filter(loc => loc.entityId === 'the-star').map(loc => ({ ...loc, key: `${day.id}:${loc.nodeId}` })));
  assert.ok(visits.length > 5);
  assert.equal(new Set(visits.map(v => v.key)).size, visits.length);
  assert.ok(visits.every(v => v.name === '更新后的酒店' && v.lat === -33.8));
  assert.equal(trip.hotel.name, '更新后的酒店');
  const day = trip.days[1];
  const [first, second, third] = day.nodes;
  assert.ok(getTransfer(day, first.id, second.id));
  assert.equal(getTransfer(day, second.id, first.id), null);
  [day.nodes[1], day.nodes[2]] = [third, second];
  assert.equal(getTransfer(day, day.nodes[0].id, day.nodes[1].id), null);
  assert.ok(getTransfer(day, first.id, second.id));
});

test('配置错误指出不存在的 entity、重复节点和失效交通引用', () => {
  const badEntity = structuredClone(itinerary);
  badEntity.days[0].nodes[0].entity = 'missing';
  assert.throws(() => buildTrip(entities, badEntity), /未知 entity：missing/);
  const duplicate = structuredClone(itinerary);
  duplicate.days[0].nodes[1].id = duplicate.days[0].nodes[0].id;
  assert.throws(() => buildTrip(entities, duplicate), /节点 ID 缺失或重复/);
  const badTransfer = structuredClone(itinerary);
  badTransfer.days[0].transfers[0].to = 'missing';
  assert.throws(() => buildTrip(entities, badTransfer), /交通引用了不存在的节点/);
});
