/**
 * 身体数据页
 */
const BodyPage = {
  formDate: Util.formatDate(new Date()),
  records: [],

  async render(container) {
    this.records = await DB.query('body_measurements', { field:'date', order:'desc', limit:30 });

    container.innerHTML = `
      <div class="section-title">录入身体数据</div>
      <div class="card card-glow">
        <div class="form-row"><span class="form-label">日期</span><input type="date" class="form-value-input" id="body-date" value="${this.formDate}" /></div>
        <div class="form-row"><span class="form-label">体重 (kg)</span><input class="form-input" id="body-weight" type="number" step="0.1" placeholder="0.0" /></div>
        <div class="form-row"><span class="form-label">体脂率 (%)</span><input class="form-input" id="body-fat" type="number" step="0.1" placeholder="选填" /></div>
        <div class="form-row"><span class="form-label">胸围 (cm)</span><input class="form-input" id="body-chest" type="number" step="0.1" placeholder="选填" /></div>
        <div class="form-row"><span class="form-label">臂围 (cm)</span><input class="form-input" id="body-arm" type="number" step="0.1" placeholder="选填" /></div>
        <div class="form-row"><span class="form-label">腰围 (cm)</span><input class="form-input" id="body-waist" type="number" step="0.1" placeholder="选填" /></div>
        <div class="form-row"><span class="form-label">臀围 (cm)</span><input class="form-input" id="body-hip" type="number" step="0.1" placeholder="选填" /></div>
        <div class="form-row"><span class="form-label">大腿围 (cm)</span><input class="form-input" id="body-thigh" type="number" step="0.1" placeholder="选填" /></div>
        <button class="btn-primary save-form-btn" onclick="BodyPage.save()">保存数据</button>
      </div>
      <div class="section-title">历史记录</div>
      ${this.records.length ? this.records.map(r => `
        <div class="card">
          <div class="flex-between"><span class="body-date">${r.date}</span><button class="tag tag-pink" onclick="BodyPage.remove('${r._id}')">删除</button></div>
          <div class="body-data-grid">
            ${r.weight ? `<div class="body-data-item"><span class="data-val text-neon">${r.weight}</span><span class="data-unit">kg</span></div>` : ''}
            ${r.bodyFat ? `<div class="body-data-item"><span class="data-val text-pink">${r.bodyFat}%</span><span class="data-unit">体脂</span></div>` : ''}
            ${r.chest ? `<div class="body-data-item"><span class="data-val">${r.chest}</span><span class="data-unit">胸围</span></div>` : ''}
            ${r.arm ? `<div class="body-data-item"><span class="data-val">${r.arm}</span><span class="data-unit">臂围</span></div>` : ''}
            ${r.waist ? `<div class="body-data-item"><span class="data-val">${r.waist}</span><span class="data-unit">腰围</span></div>` : ''}
            ${r.hip ? `<div class="body-data-item"><span class="data-val">${r.hip}</span><span class="data-unit">臀围</span></div>` : ''}
            ${r.thigh ? `<div class="body-data-item"><span class="data-val">${r.thigh}</span><span class="data-unit">大腿</span></div>` : ''}
          </div>
        </div>`).join('') : '<div class="empty-state"><span class="icon">📏</span><p>还没有身体数据记录</p></div>'}
    `;
  },

  async save() {
    const get = id => document.getElementById(id)?.value || '';
    const weight = get('body-weight');
    if (!weight) { App.showToast('请至少填写体重'); return; }

    const record = {
      date: document.getElementById('body-date').value || Util.formatDate(new Date()),
      weight: parseFloat(weight) || 0,
      bodyFat: get('body-fat') ? parseFloat(get('body-fat')) : null,
      chest: get('body-chest') ? parseFloat(get('body-chest')) : null,
      arm: get('body-arm') ? parseFloat(get('body-arm')) : null,
      waist: get('body-waist') ? parseFloat(get('body-waist')) : null,
      hip: get('body-hip') ? parseFloat(get('body-hip')) : null,
      thigh: get('body-thigh') ? parseFloat(get('body-thigh')) : null,
      createdAt: new Date().toISOString(),
    };

    await DB.add('body_measurements', record);
    App.showToast('保存成功');
    this.render(document.getElementById('page-content'));
  },

  async remove(id) {
    if (!confirm('确定删除这条记录？')) return;
    await DB.remove('body_measurements', id);
    App.showToast('已删除');
    this.render(document.getElementById('page-content'));
  },
};
