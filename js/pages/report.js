/**
 * 训练报告页（周报/月报）
 */
const ReportPage = {
  reportType: 'weekly',

  async render(container) {
    const isWeekly = this.reportType === 'weekly';
    const PART_COLORS = { chest:'#ff2d78', back:'#00f0ff', legs:'#b829ea', shoulders:'#f7e358', arms:'#00ff88', core:'#ff8800', custom:'#888' };
    const PART_NAMES = { chest:'胸部', back:'背部', legs:'腿部', shoulders:'肩部', arms:'手臂', core:'核心', custom:'自定义' };

    let startDate, endDate, prevStart, prevEnd, dateRange;
    if (isWeekly) {
      const week = Util.getCurrentWeekRange();
      startDate = week.start; endDate = week.end;
      dateRange = `${week.start} - ${week.end}`;
      const pm = new Date(week.monday); pm.setDate(pm.getDate()-7);
      const pw = Util.getWeekRange(pm); prevStart = pw.start; prevEnd = pw.end;
    } else {
      const now = new Date();
      const m = Util.getMonthRange(now.getFullYear(), now.getMonth());
      startDate = m.start; endDate = m.end;
      dateRange = `${now.getFullYear()}年${now.getMonth()+1}月`;
      const pm = Util.getMonthRange(now.getFullYear(), now.getMonth()-1);
      prevStart = pm.start; prevEnd = pm.end;
    }

    const records = await DB.query('training_records', { where:{date:{$gte:startDate,$lte:endDate}}, field:'date', order:'desc', limit:200 });
    const prevRecords = await DB.query('training_records', { where:{date:{$gte:prevStart,$lte:prevEnd}}, field:'date', order:'desc', limit:200 });

    const trainingDays = new Set(records.map(r=>r.date)).size;
    let totalExercises = 0, totalVolume = 0;
    const partCount = {}, allEx = [];
    records.forEach(r => { (r.exercises||[]).forEach(ex => {
      totalExercises++; totalVolume += (ex.sets||0)*(ex.reps||0)*(ex.weight||0);
      const p = ex.category||'custom'; partCount[p] = (partCount[p]||0)+1; allEx.push({...ex, date:r.date});
    });});

    const max = Math.max(1,...Object.values(partCount));
    const bodyParts = Object.entries(partCount).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({name:PART_NAMES[k]||k, count:v, percent:Math.round(v/max*100), color:PART_COLORS[k]||'#888'}));

    let comparison = null;
    if (prevRecords.length) {
      const pvDays = new Set(prevRecords.map(r=>r.date)).size;
      let pvVol = 0; prevRecords.forEach(r=>{(r.exercises||[]).forEach(ex=>{pvVol+=(ex.sets||0)*(ex.reps||0)*(ex.weight||0);});});
      comparison = { trainingDays: trainingDays - pvDays, totalVolume: Math.round((totalVolume-pvVol)/1000*10)/10 };
    }

    const best = {}; allEx.forEach(ex=>{if(!best[ex.name]||ex.weight>best[ex.name].weight)best[ex.name]=ex;});
    const personalRecords = Object.values(best).sort((a,b)=>b.weight-a.weight).slice(0,5);

    container.innerHTML = `
      <div class="toggle-bar">
        <button class="toggle-item ${isWeekly?'active':''}" onclick="ReportPage.switchType('weekly')">📅 周报</button>
        <button class="toggle-item ${!isWeekly?'active':''}" onclick="ReportPage.switchType('monthly')">📆 月报</button>
      </div>
      <div class="card" style="text-align:center"><span class="report-range text-neon">${dateRange}</span></div>
      <div class="card card-glow"><div class="stats-row">
        <div class="stat-item"><span class="stat-number">${trainingDays}</span><span class="stat-label">训练天数</span></div>
        <div class="stat-divider"></div>
        <div class="stat-item"><span class="stat-number">${totalExercises}</span><span class="stat-label">总动作数</span></div>
        <div class="stat-divider"></div>
        <div class="stat-item"><span class="stat-number">${(totalVolume/1000).toFixed(1)}</span><span class="stat-label">总重量(t)</span></div>
      </div></div>
      ${comparison ? `<div class="card"><div class="card-title">与上期对比</div><div class="compare-row"><span>训练天数</span><span class="${comparison.trainingDays>=0?'up':'down'}">${comparison.trainingDays>=0?'↑':'↓'} ${Math.abs(comparison.trainingDays)}</span></div><div class="compare-row"><span>训练总量</span><span class="${comparison.totalVolume>=0?'up':'down'}">${comparison.totalVolume>=0?'↑':'↓'} ${Math.abs(comparison.totalVolume)}kg</span></div></div>` : ''}
      <div class="section-title">部位训练分布</div>
      <div class="card">${bodyParts.length ? bodyParts.map(d => `<div class="bar-row"><span class="bar-label">${d.name}</span><div class="bar-track"><div class="bar-fill" style="width:${d.percent}%;background:${d.color};box-shadow:0 0 10px ${d.color};"></div></div><span class="bar-value">${d.count}</span></div>`).join('') : '<div class="empty-state"><p>暂无数据</p></div>'}</div>
      ${personalRecords.length ? `<div class="section-title">🔥 本期最佳</div>${personalRecords.map(r => `<div class="card"><div class="flex-between"><div class="flex-row"><span class="pr-icon">🏆</span><div><span class="pr-name">${r.name}</span><span class="pr-detail">${r.sets}组×${r.reps}次 · ${r.weight}kg</span></div></div><span class="tag tag-pink">PB</span></div></div>`).join('')}` : ''}
    `;
  },

  switchType(type) {
    this.reportType = type;
    this.render(document.getElementById('page-content'));
  },
};
