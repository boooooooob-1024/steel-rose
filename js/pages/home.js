/**
 * 首页 - 今日训练概览
 */
const HomePage = {
  async render(container) {
    const now = new Date();
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    const today = Util.formatDate(now);
    const records = await DB.query('training_records', { field: 'date', order: 'desc', limit: 60 });

    const todayRecords = records.filter(r => r.date === today).map(r => ({
      ...r,
      dateStr: '今天',
      exerciseCount: (r.exercises || []).length,
    }));

    const recentRecords = records.filter(r => r.date !== today).slice(0, 5).map(r => ({
      ...r,
      dateStr: r.date,
      dayOfWeek: Util.getDayOfWeekCN(r.date),
      exerciseCount: (r.exercises || []).length,
    }));

    const todayCount = todayRecords.reduce((sum, r) => sum + (r.exercises || []).length, 0);
    const weekRange = Util.getCurrentWeekRange();
    const weekRecords = records.filter(r => r.date >= weekRange.start && r.date <= weekRange.end);
    const weekDays = new Set(weekRecords.map(r => r.date)).size;
    const monthRange = Util.getCurrentMonthRange();
    const monthRecords = records.filter(r => r.date >= monthRange.start && r.date <= monthRange.end);
    const monthVolume = Math.round(Util.calcTotalVolume(monthRecords) / 1000);

    const todayHTML = todayRecords.length === 0
      ? `<div class="empty-state"><span class="icon">🏋️</span><p>今天还没开练，铁片在等你</p><button class="btn-primary" onclick="App.navigate('log')">开始训练</button></div>`
      : todayRecords.map(r => `
        <div class="card">
          <div class="flex-between"><span class="record-date">${r.dateStr}</span><span class="tag tag-purple">${r.exerciseCount} 个动作</span></div>
          <div class="divider"></div>
          ${(r.exercises||[]).map(ex => `<div class="exercise-row"><span>${ex.name}</span><span class="detail">${ex.sets}组 × ${ex.reps}次 · ${ex.weight}kg</span></div>`).join('')}
        </div>`).join('');

    const recentHTML = recentRecords.length > 0 ? `
      <div class="section-title">最近训练</div>
      ${recentRecords.map(r => `
        <div class="card" onclick="App.navigate('log','id=${r._id}')">
          <div class="flex-between"><div class="flex-row"><span class="recent-dot"></span><span>${r.dateStr} ${r.dayOfWeek}</span></div><span class="tag tag-cyan">${r.exerciseCount} 动作</span></div>
        </div>`).join('')}` : '';

    container.innerHTML = `
      <div class="hero-section">
        <div class="hero-glitch-line"></div>
        <span class="hero-title text-neon">钢铁玫瑰</span>
        <span class="hero-subtitle">IRON ROSE · 健身日记</span>
        <span class="hero-date">${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 星期${days[now.getDay()]}</span>
      </div>
      <div class="card card-glow stats-card">
        <div class="stats-row">
          <div class="stat-item"><span class="stat-number">${todayCount}</span><span class="stat-label">今日动作</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-number">${weekDays}</span><span class="stat-label">本周训练</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-number">${monthVolume}</span><span class="stat-label">月总量(kg)</span></div>
        </div>
      </div>
      <div class="quick-actions">
        <div class="action-btn" onclick="App.navigate('log')"><span class="action-icon">📝</span><span class="action-text">记录训练</span><span class="action-desc">开始今天的训练</span></div>
        <div class="action-btn" onclick="App.navigate('exercises')"><span class="action-icon">📋</span><span class="action-text">动作库</span><span class="action-desc">浏览与管理动作</span></div>
        <div class="action-btn" onclick="App.navigate('report')"><span class="action-icon">📊</span><span class="action-text">训练报告</span><span class="action-desc">周报 · 月报</span></div>
        <div class="action-btn" onclick="App.navigate('body')"><span class="action-icon">📏</span><span class="action-text">身体数据</span><span class="action-desc">体重·围度·体脂</span></div>
      </div>
      <div class="section-title">今日训练</div>
      ${todayHTML}
      ${recentHTML}
    `;
  },
};
