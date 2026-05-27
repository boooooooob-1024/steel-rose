/**
 * 训练日历页
 */
const CalendarPage = {
  year: 0,
  month: 0,
  selectedDate: '',
  allRecords: [],

  async render(container) {
    const now = new Date();
    this.year = now.getFullYear();
    this.month = now.getMonth() + 1;
    await this.loadData(container);
  },

  async loadData(container) {
    const range = Util.getMonthRange(this.year, this.month - 1);
    this.allRecords = await DB.query('training_records', {
      where: { date: { $gte: range.start, $lte: range.end } },
      field: 'date', order: 'desc', limit: 200,
    });

    const trainingDates = {};
    this.allRecords.forEach(r => {
      if (!trainingDates[r.date]) trainingDates[r.date] = [];
      trainingDates[r.date].push(r);
    });

    this.renderCalendar(container, trainingDates);
  },

  renderCalendar(container, trainingDates) {
    const total = Util.getDaysInMonth(this.year, this.month - 1);
    const first = Util.getFirstDayOfMonth(this.year, this.month - 1);
    const today = Util.formatDate(new Date());
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

    let dayCells = '';
    for (let i = 0; i < first; i++) dayCells += '<div class="day-cell empty"></div>';
    for (let d = 1; d <= total; d++) {
      const ds = `${this.year}-${String(this.month).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const hasTraining = !!trainingDates[ds];
      const isToday = ds === today;
      const isSelected = ds === this.selectedDate;

      // 提取简略训练内容
      let briefHTML = '';
      if (hasTraining) {
        const names = new Set();
        trainingDates[ds].forEach(r => { (r.exercises||[]).forEach(ex => names.add(ex.name)); });
        const brief = [...names].slice(0, 2).map(n => n.length > 2 ? n.slice(-2) : n).join('·');
        briefHTML = `<span class="day-brief">${brief}</span>`;
      }

      dayCells += `<div class="day-cell${isToday ? ' today' : ''}${hasTraining ? ' has-training' : ''}${isSelected ? ' selected' : ''}" onclick="CalendarPage.selectDay('${ds}', ${hasTraining})">
        <span class="day-num">${d}</span>${briefHTML}
      </div>`;
    }

    const selectedHTML = this.selectedDate ? this.renderSelected(trainingDates) : '';

    container.innerHTML = `
      <div class="month-header">
        <button class="month-nav" onclick="CalendarPage.goMonth(${this.year},${this.month},-1)">◀</button>
        <div class="month-title-row"><span class="month-title">${this.year}年${this.month}月</span><span class="month-stats text-neon">${Object.keys(trainingDates).length} 天训练</span></div>
        <button class="month-nav" onclick="CalendarPage.goMonth(${this.year},${this.month},1)">▶</button>
      </div>
      <div class="weekday-header">${weekdays.map(w => `<span class="weekday">${w}</span>`).join('')}</div>
      <div class="calendar-grid">${dayCells}</div>
      <div class="divider"></div>
      ${selectedHTML || '<div class="empty-state"><span class="icon">👆</span><p>点击高亮日期查看训练详情</p></div>'}
    `;
  },

  renderSelected(trainingDates) {
    const records = trainingDates[this.selectedDate] || [];
    if (!records.length) return `<div class="section-title">${this.selectedDate}</div><div class="empty-state"><span class="icon">😴</span><p>这天没有训练记录</p></div>`;

    const d = new Date(this.selectedDate);
    const days = ['日','一','二','三','四','五','六'];
    let html = `<div class="section-title">${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${days[d.getDay()]}</div>`;

    records.forEach(r => {
      html += `<div class="card">`;
      (r.exercises||[]).forEach(ex => {
        html += `<div class="day-detail-row"><div class="flex-row"><span class="detail-dot"></span><span>${ex.name}</span></div><span class="detail-data">${ex.sets}组 × ${ex.reps}次 · ${ex.weight}kg</span></div>`;
      });
      if (r.note) html += `<div class="detail-note"><span class="text-dim">📝 ${r.note}</span></div>`;
      html += `<div class="flex-row" style="gap:12px;margin-top:12px"><button class="tag tag-purple" onclick="App.navigate('log','id=${r._id}')">编辑</button><button class="tag tag-pink" onclick="CalendarPage.deleteRecord('${r._id}')">删除</button></div>`;
      html += `</div>`;
    });
    return html;
  },

  selectDay(date, hasTraining) {
    this.selectedDate = date;
    const container = document.getElementById('page-content');
    const trainingDates = {};
    this.allRecords.forEach(r => {
      if (!trainingDates[r.date]) trainingDates[r.date] = [];
      trainingDates[r.date].push(r);
    });
    this.renderCalendar(container, trainingDates);
  },

  async goMonth(y, m, delta) {
    if (delta === -1) { if (m === 1) { this.year = y - 1; this.month = 12; } else { this.year = y; this.month = m - 1; } }
    else { if (m === 12) { this.year = y + 1; this.month = 1; } else { this.year = y; this.month = m + 1; } }
    this.selectedDate = '';
    const container = document.getElementById('page-content');
    await this.loadData(container);
  },

  async deleteRecord(id) {
    if (!confirm('确定要删除这条训练记录吗？')) return;
    await DB.remove('training_records', id);
    App.showToast('已删除');
    const container = document.getElementById('page-content');
    this.selectedDate = '';
    await this.loadData(container);
  },
};
