/**
 * 钢铁玫瑰 · 数据访问层（网页版）
 * 使用 localStorage 存储所有数据
 */
const DB = (() => {
  const STORE_KEY = {
    training_records: 'trainingRecords',
    body_measurements: 'bodyMeasurements',
  };

  function getStoreKey(collection) {
    return STORE_KEY[collection] || collection;
  }

  async function query(collection, options = {}) {
    const raw = localStorage.getItem(getStoreKey(collection));
    let data = [];
    try { data = JSON.parse(raw) || []; } catch (e) { data = []; }

    let result = data;
    if (options.where && options.where.date) {
      const d = options.where.date;
      if (d.$gte && d.$lte) {
        result = data.filter(r => r.date >= d.$gte && r.date <= d.$lte);
      }
    }
    result.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    if (options.limit) result = result.slice(0, options.limit);
    return result;
  }

  async function add(collection, data) {
    const key = getStoreKey(collection);
    const raw = localStorage.getItem(key);
    let records = [];
    try { records = JSON.parse(raw) || []; } catch (e) {}
    const id = 'local_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    records.push({ ...data, _id: id });
    localStorage.setItem(key, JSON.stringify(records));
    return id;
  }

  async function update(collection, id, data) {
    const key = getStoreKey(collection);
    const raw = localStorage.getItem(key);
    let records = [];
    try { records = JSON.parse(raw) || []; } catch (e) {}
    const idx = records.findIndex(r => r._id === id);
    if (idx >= 0) records[idx] = { ...records[idx], ...data };
    localStorage.setItem(key, JSON.stringify(records));
  }

  async function remove(collection, id) {
    const key = getStoreKey(collection);
    const raw = localStorage.getItem(key);
    let records = [];
    try { records = JSON.parse(raw) || []; } catch (e) {}
    localStorage.setItem(key, JSON.stringify(records.filter(r => r._id !== id)));
  }

  return { query, add, update, remove };
})();
