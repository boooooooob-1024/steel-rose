/**
 * 训练记录页
 */
const LogPage = {
  trainingDate: '', exercises: [], note: '', editId: null,

  async render(container, params) {
    this.trainingDate = Util.formatDate(new Date());
    this.exercises = []; this.note = ''; this.editId = null;

    if (params) {
      const search = new URLSearchParams(params);
      if (search.get('id')) this.editId = search.get('id');
      if (search.get('exercises')) {
        try { const names = JSON.parse(decodeURIComponent(search.get('exercises')));
          this.addByNames(names); } catch(e) {}
      }
    }

    if (this.editId) await this.loadRecord();

    const d = new Date(this.trainingDate);
    const days = ['日','一','二','三','四','五','六'];
    const displayDate = `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${days[d.getDay()]}`;

    this.renderView(container, displayDate);
  },

  addByNames(names) {
    const defaults = JSON.parse(localStorage.getItem('defaultExercises')||'[]');
    const customs = JSON.parse(localStorage.getItem('customExercises')||'[]');
    const all = [...defaults, ...customs];
    const memories = JSON.parse(localStorage.getItem('exerciseMemory')||'{}');

    names.forEach(name => {
      const found = all.find(e => e.name === name);
      const mem = memories[name];
      this.exercises.push({
        name, icon: found?found.icon:'⚡', category: found?found.category:'custom',
        sets: mem ? String(mem.sets) : '', reps: mem ? String(mem.reps) : '', weight: mem ? String(mem.weight) : '',
        memory: mem || null, showMemory: !!mem,
      });
    });
  },

  async loadRecord() {
    const records = await DB.query('training_records', { field:'date', order:'desc', limit:500 });
    const r = records.find(r => r._id === this.editId);
    if (r) {
      this.trainingDate = r.date;
      this.note = r.note || '';
      this.exercises = (r.exercises||[]).map(ex => ({ ...ex, sets:String(ex.sets), reps:String(ex.reps), weight:String(ex.weight), memory:null, showMemory:false }));
    }
  },

  renderView(container, displayDate) {
    const exHTML = this.exercises.map((ex, i) => `
      <div class="card exercise-edit-card">
        <div class="flex-between" style="margin-bottom:8px"><span class="exercise-edit-name">${ex.name}</span><button class="delete-btn" onclick="LogPage.removeEx(${i})">✕</button></div>
        ${ex.showMemory ? `<div class="memory-bar"><span>📌 检测到上次记录: ${ex.memory.sets}组×${ex.memory.reps}次 ${ex.memory.weight}kg</span><div class="flex-row" style="gap:8px;margin-top:8px"><button class="tag tag-cyan" onclick="LogPage.useMem(${i})">沿用</button><button class="tag tag-pink" onclick="LogPage.clrMem(${i})">重新填</button></div></div>` : ''}
        <div class="input-row">
          <div class="input-group"><span class="input-label">组数</span><input class="number-input" type="number" value="${ex.sets}" onchange="LogPage.setField(${i},'sets',this.value)" placeholder="0" /><span class="input-unit">组</span></div>
          <div class="input-group"><span class="input-label">次数</span><input class="number-input" type="number" value="${ex.reps}" onchange="LogPage.setField(${i},'reps',this.value)" placeholder="0" /><span class="input-unit">次</span></div>
          <div class="input-group"><span class="input-label">重量</span><input class="number-input" type="number" value="${ex.weight}" step="0.5" onchange="LogPage.setField(${i},'weight',this.value)" placeholder="0" /><span class="input-unit">kg</span></div>
        </div>
      </div>`).join('');

    container.innerHTML = `
      <div class="card date-card">
        <div class="flex-between"><div class="flex-row"><span class="date-icon">📅</span><span class="date-text">${displayDate}</span></div><input type="date" class="date-input" value="${this.trainingDate}" onchange="LogPage.changeDate(this.value)" /></div>
      </div>
      <div class="section-title">训练动作</div>
      ${this.exercises.length ? exHTML : '<div class="empty-state"><span class="icon">📋</span><p>还没有添加动作</p><div class="flex-row" style="gap:12px;margin-top:16px"><button class="btn-primary" onclick="App.navigate(\'exercises\')">从动作库选择</button></div></div>'}
      ${this.exercises.length ? '<div style="padding:0 24px;margin-top:8px"><button class="btn-ghost" onclick="App.navigate(\'exercises\')" style="width:100%;text-align:center">+ 添加更多动作</button></div>' : ''}
      <div class="section-title">备注</div>
      <div class="card"><textarea class="note-input" placeholder="今天的训练感受...（可选）" onchange="LogPage.changeNote(this.value)">${this.note}</textarea></div>
      <div class="save-bar"><button class="btn-primary save-btn" onclick="LogPage.save()">💾 保存训练记录</button></div>
    `;
  },

  changeDate(v) { this.trainingDate = v; this.render(document.getElementById('page-content')); },
  changeNote(v) { this.note = v; },
  setField(i, field, v) { this.exercises[i][field] = v; },
  removeEx(i) { this.exercises.splice(i,1); this.render(document.getElementById('page-content')); },
  useMem(i) { const ex = this.exercises[i]; if (ex.memory) { ex.sets = String(ex.memory.sets); ex.reps = String(ex.memory.reps); ex.weight = String(ex.memory.weight); ex.showMemory = false; } this.render(document.getElementById('page-content')); },
  clrMem(i) { this.exercises[i].showMemory = false; this.render(document.getElementById('page-content')); },

  async save() {
    const valid = this.exercises.filter(ex => ex.name.trim());
    if (!valid.length) { App.showToast('请至少添加一个动作'); return; }
    if (valid.some(ex => !ex.sets || !ex.reps || !ex.weight)) { App.showToast('请填写完整数据'); return; }

    const record = {
      date: this.trainingDate,
      exercises: valid.map(ex => ({ name:ex.name, category:ex.category, sets:parseInt(ex.sets)||0, reps:parseInt(ex.reps)||0, weight:parseFloat(ex.weight)||0 })),
      note: this.note, createdAt: new Date().toISOString(),
    };

    if (this.editId) await DB.update('training_records', this.editId, record);
    else { const id = await DB.add('training_records', record); record._id = id; }

    const memories = JSON.parse(localStorage.getItem('exerciseMemory')||'{}');
    valid.forEach(ex => { memories[ex.name] = { sets:parseInt(ex.sets)||0, reps:parseInt(ex.reps)||0, weight:parseFloat(ex.weight)||0, date:this.trainingDate }; });
    localStorage.setItem('exerciseMemory', JSON.stringify(memories));

    App.showToast('保存成功');
    setTimeout(() => App.goBack(), 800);
  },
};
