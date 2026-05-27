/**
 * 身体可视化页 - 肌肉热力图 + 趋势图表
 */
const VisualizePage = {
  viewMode: 'muscle',
  muscleData: [],
  weightTrend: [],
  weeklyVolume: [],
  heatValues: {},

  async render(container) {
    await this.loadData();
    this.renderView(container);
  },

  async loadData() {
    const d30 = new Date(); d30.setDate(d30.getDate() - 30);
    const startDate = Util.formatDate(d30);
    const today = Util.formatDate(new Date());
    const records = await DB.query('training_records', {
      where: { date: { $gte: startDate, $lte: today } },
      field: 'date', order: 'desc', limit: 200,
    });
    const bodyRecords = await DB.query('body_measurements', { field: 'date', order: 'asc', limit: 30 });

    const PART_COLORS = { chest:'#ff2d78', back:'#00f0ff', legs:'#b829ea', shoulders:'#f7e358', arms:'#00ff88', core:'#ff8800', custom:'#888' };
    const PART_NAMES = { chest:'胸部', back:'背部', legs:'腿部', shoulders:'肩部', arms:'手臂', core:'核心', custom:'自定义' };

    const partCount = {};
    records.forEach(r => { (r.exercises||[]).forEach(ex => { const p = ex.category||'custom'; partCount[p] = (partCount[p]||0)+1; }); });
    const max = Math.max(1, ...Object.values(partCount));
    this.muscleData = Object.entries(partCount).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({ name: PART_NAMES[k]||k, key:k, count:v, percent: Math.round(v/max*100), color: PART_COLORS[k]||'#888' }));
    const heatValues = {}; Object.entries(partCount).forEach(([k,v]) => { heatValues[k] = Math.min(1, v/max); });
    this.heatValues = heatValues;

    const wMap = {};
    records.forEach(r => {
      const week = Util.getWeekRange(new Date(r.date));
      if (!wMap[week.start]) wMap[week.start] = { week: week.start, volume: 0 };
      (r.exercises||[]).forEach(ex => { wMap[week.start].volume += (ex.sets||0)*(ex.reps||0)*(ex.weight||0); });
    });
    const maxVol = Math.max(1, ...Object.values(wMap).map(w=>w.volume));
    this.weeklyVolume = Object.values(wMap).sort((a,b)=>a.week.localeCompare(b.week)).slice(-8).map(w=>({ week: w.week.slice(5), volume: (w.volume/1000).toFixed(2), percent: Math.round(w.volume/maxVol*100) }));

    if (bodyRecords.length) {
      const ws = bodyRecords.map(r=>r.weight);
      const minW = Math.min(...ws), maxW = Math.max(...ws);
      const range = Math.max(1, maxW - minW);
      this.weightTrend = bodyRecords.slice(-10).map(r=>({ date: r.date, dateShort: r.date.slice(5), weight: r.weight, percent: Math.round((r.weight-minW)/range*80)+10 }));
    }
  },

  renderView(container) {
    const isMuscle = this.viewMode === 'muscle';
    container.innerHTML = `
      <div class="toggle-bar">
        <button class="toggle-item ${isMuscle?'active':''}" onclick="VisualizePage.switchView('muscle')">🔥 肌肉热力图</button>
        <button class="toggle-item ${!isMuscle?'active':''}" onclick="VisualizePage.switchView('trend')">📈 趋势图表</button>
      </div>
      ${isMuscle ? this.renderMuscle() : this.renderTrend()}
    `;
  },

  renderMuscle() {
    const parts = this.muscleData;
    const maxVal = Math.max(1, ...parts.map(d => d.count));
    const colors = { chest:'#d9704a', back:'#8b7355', legs:'#5a7a6e', shoulders:'#c4a35a', arms:'#7a9e7e', core:'#d4a76a' };

    // 雷达图参数
    const cx = 150, cy = 150, r = 120;
    const axes = ['chest', 'back', 'legs', 'shoulders', 'arms', 'core'];
    const labels = { chest:'胸部', back:'背部', legs:'腿部', shoulders:'肩部', arms:'手臂', core:'核心' };

    // 计算顶点坐标
    const getPoint = (i, val) => {
      const angle = (Math.PI * 2 / 6) * i - Math.PI / 2;
      const dist = r * val;
      return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) };
    };

    // 背景网格
    let gridLines = '';
    for (let lv = 0.25; lv <= 1; lv += 0.25) {
      const pts = axes.map((_, i) => {
        const p = getPoint(i, lv);
        return `${p.x},${p.y}`;
      }).join(' ');
      gridLines += `<polygon points="${pts}" fill="none" stroke="var(--border-color)" stroke-width="0.5" />`;
    }

    // 轴线
    let axisLines = '';
    axes.forEach((_, i) => {
      const p = getPoint(i, 1);
      axisLines += `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="var(--border-color)" stroke-width="0.5" />`;
    });

    // 数据多边形
    const dataPts = axes.map((ax, i) => {
      const count = parts.find(d => d.key === ax)?.count || 0;
      const val = count / maxVal;
      return getPoint(i, val);
    });
    const dataPath = dataPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

    // 数据点
    let dataDots = '';
    axes.forEach((ax, i) => {
      const count = parts.find(d => d.key === ax)?.count || 0;
      const val = count / maxVal;
      const p = getPoint(i, val);
      const col = colors[ax] || '#d9704a';
      dataDots += `<circle cx="${p.x}" cy="${p.y}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5" />`;
    });

    // 标签
    let labelText = '';
    axes.forEach((ax, i) => {
      const p = getPoint(i, 1.15);
      const count = parts.find(d => d.key === ax)?.count || 0;
      labelText += `<text x="${p.x}" y="${p.y}" text-anchor="middle" dominant-baseline="middle" fill="var(--text-secondary)" font-size="11" font-family="inherit">${labels[ax]} ${count}次</text>`;
    });

    const svgHTML = `
      <svg viewBox="0 0 300 300" class="radar-chart">
        ${gridLines}
        ${axisLines}
        <path d="${dataPath}" fill="rgba(217,112,74,0.15)" stroke="#d9704a" stroke-width="2" stroke-linejoin="round" />
        ${dataDots}
        ${labelText}
      </svg>`;

    return `
      <div class="card" style="text-align:center;padding:12px 4px">
        <div class="card-title" style="text-align:center">训练雷达图（近30天）</div>
        ${svgHTML}
      </div>
      <div class="section-title">各部位训练次数</div>
      <div class="card">${this.renderBars(parts)}</div>
    `;
  },

  renderTrend() {
    return `
      <div class="section-title">体重变化</div>
      <div class="card">${this.weightTrend.length ? this.weightTrend.map(w => `<div class="chart-row"><span class="chart-date">${w.dateShort}</span><div class="chart-bar-track"><span class="chart-dot" style="left:${w.percent}%"></span></div><span class="chart-val">${w.weight}kg</span></div>`).join('') : '<div class="empty-state"><p>暂无体重数据</p></div>'}</div>
      <div class="section-title">每周训练量</div>
      <div class="card">${this.weeklyVolume.length ? this.renderBars(this.weeklyVolume.map(w=>({ name:w.week, count:w.volume+'t', percent:w.percent, color:'linear-gradient(90deg, var(--neon-purple), var(--neon-cyan))' }))) : '<div class="empty-state"><p>暂无数据</p></div>'}</div>
    `;
  },

  renderBars(data) {
    return data.map(d => `
      <div class="bar-row">
        <span class="bar-label">${d.name}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${d.percent}%;background:${d.color||'var(--accent)'};"></div></div>
        <span class="bar-value">${d.count}</span>
      </div>`).join('');
  },

  switchView(mode) {
    this.viewMode = mode;
    this.renderView(document.getElementById('page-content'));
  },
};
