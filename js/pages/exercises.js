/**
 * 动作库页
 */
const ExercisesPage = {
  activeCategory: 'all',
  exercises: [],
  selected: new Set(),
  categories: [
    { key:'all', name:'全部', icon:'💪' }, { key:'chest', name:'胸部', icon:'🏋️' },
    { key:'back', name:'背部', icon:'🧗' }, { key:'legs', name:'腿部', icon:'🦵' },
    { key:'shoulders', name:'肩部', icon:'🦅' }, { key:'arms', name:'手臂', icon:'💪' },
    { key:'core', name:'核心', icon:'🔄' },
  ],

  async render(container) {
    const defaults = JSON.parse(localStorage.getItem('defaultExercises') || '[]');
    const customs = JSON.parse(localStorage.getItem('customExercises') || '[]');
    const memories = JSON.parse(localStorage.getItem('exerciseMemory') || '{}');
    this.exercises = [...defaults, ...customs].map(ex => ({ ...ex, checked: this.selected.has(ex.name), lastUsed: memories[ex.name] || null }));
    this.renderView(container);
  },

  renderView(container) {
    const categories = this.categories;
    // 先同步 checked 状态
    this.exercises.forEach(ex => { ex.checked = this.selected.has(ex.name); });
    const filtered = this.activeCategory === 'all' ? this.exercises : this.exercises.filter(e => e.category === this.activeCategory);
    const count = this.selected.size;

    container.innerHTML = `
      <div class="category-tabs">${categories.map(c => `<button class="tab-pill ${this.activeCategory===c.key?'active':''}" onclick="ExercisesPage.filterCat('${c.key}')">${c.icon} ${c.name}</button>`).join('')}</div>
      <div class="scroll-area">
        ${filtered.map(ex => `
          <div class="card exercise-item ${ex.checked?'selected':''}" onclick="ExercisesPage.toggle('${ex.name.replace(/'/g,"\\'")}')">
            <div class="flex-between">
              <div class="flex-row"><span class="exercise-icon">${ex.icon}</span><div><span class="exercise-name">${ex.name}</span>${ex.lastUsed ? `<div class="memory-hint"><span class="text-dim">上次: ${ex.lastUsed.sets}组×${ex.lastUsed.reps}次 ${ex.lastUsed.weight}kg</span></div>` : ''}</div></div>
              <span class="check-box ${ex.checked?'checked':''}">${ex.checked?'✓':''}</span>
            </div>
          </div>`).join('')}
        ${filtered.length === 0 ? '<div class="empty-state"><span class="icon">📭</span><p>该分类下暂无动作</p></div>' : ''}
      </div>
      <div class="bottom-bar">
        ${count > 0 ? `<button class="btn-cyan" onclick="ExercisesPage.startTraining()">开始训练 (${count}个动作)</button>` : ''}
        <button class="btn-ghost" onclick="ExercisesPage.showAdd()">+ 添加自定义动作</button>
      </div>
      <div id="add-modal" class="modal-mask" style="display:none" onclick="ExercisesPage.hideAdd()">
        <div class="modal-card" onclick="event.stopPropagation()">
          <span class="modal-title">添加自定义动作</span>
          <input class="input-field" id="new-ex-name" placeholder="动作名称" />
          <div class="category-picker">${categories.filter(c=>c.key!=='all').map(c => `<button class="picker-item" data-cat="${c.key}" onclick="ExercisesPage.pickCat('${c.key}')">${c.icon} ${c.name}</button>`).join('')}</div>
          <div class="modal-buttons"><button class="btn-ghost" onclick="ExercisesPage.hideAdd()">取消</button><button class="btn-primary" onclick="ExercisesPage.addCustom()">确认添加</button></div>
        </div>
      </div>
    `;
    this.newCategory = 'chest';
  },

  filterCat(key) { this.activeCategory = key; this.renderView(document.getElementById('page-content')); },
  toggle(name) { this.selected.has(name) ? this.selected.delete(name) : this.selected.add(name); this.renderView(document.getElementById('page-content')); },

  startTraining() {
    const names = [...this.selected];
    const params = 'exercises=' + encodeURIComponent(JSON.stringify(names));
    App.navigate('log', params);
  },

  showAdd() { document.getElementById('add-modal').style.display = 'flex'; document.getElementById('new-ex-name').value = ''; },
  hideAdd() { document.getElementById('add-modal').style.display = 'none'; },
  pickCat(key) { this.newCategory = key; },
  addCustom() {
    const name = document.getElementById('new-ex-name').value.trim();
    if (!name) { App.showToast('请输入名称'); return; }
    const cat = this.newCategory || 'chest';
    const catNames = { chest:'胸部', back:'背部', legs:'腿部', shoulders:'肩部', arms:'手臂', core:'核心' };
    const customs = JSON.parse(localStorage.getItem('customExercises') || '[]');
    customs.push({ name, category: cat, categoryName: catNames[cat]||cat, icon:'⚡', isCustom:true });
    localStorage.setItem('customExercises', JSON.stringify(customs));
    this.hideAdd();
    App.showToast('添加成功');
    this.render(document.getElementById('page-content'));
  },
};
