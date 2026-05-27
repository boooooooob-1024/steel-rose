/**
 * 个人中心页
 */
const ProfilePage = {
  async render(container) {
    const userName = localStorage.getItem('userName') || '';
    const avatar = localStorage.getItem('userAvatar') || '';
    const records = await DB.query('training_records', { field: 'date', order: 'desc', limit: 365 });
    const days = new Set(records.map(r => r.date));
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      if (days.has(Util.formatDate(d))) streak++; else if (i > 0) break;
    }

    const avatarContent = avatar
      ? `<img src="${avatar}" class="avatar-img" alt="头像" />`
      : `<span class="avatar-text">${userName.charAt(0) || '💪'}</span>`;

    container.innerHTML = `
      <div class="profile-hero">
        <label class="avatar-ring">
          <input type="file" accept="image/*" onchange="ProfilePage.onAvatarPicked(this)" style="display:none" />
          <div class="avatar-inner">${avatarContent}</div>
          <span class="avatar-hint">点击更换</span>
        </label>
        <span class="user-name">${userName || '钢铁玫瑰'}</span>
        <span class="user-slogan">每一次训练都算数</span>
      </div>
      <div class="card">
        <div class="stats-row">
          <div class="stat-item"><span class="stat-number">${days.size}</span><span class="stat-label">累计训练天</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-number">${records.length}</span><span class="stat-label">总训练次数</span></div>
          <div class="stat-divider"></div>
          <div class="stat-item"><span class="stat-number">${streak}</span><span class="stat-label">连续训练天</span></div>
        </div>
      </div>
      <div class="section-title">功能</div>
      <div class="menu-list">
        <div class="menu-item" onclick="App.navigate('exercises')"><span>📋 动作库管理</span><span class="menu-arrow">›</span></div>
        <div class="menu-item" onclick="App.navigate('body')"><span>📏 身体数据</span><span class="menu-arrow">›</span></div>
        <div class="menu-item" onclick="App.navigate('report')"><span>📊 训练报告</span><span class="menu-arrow">›</span></div>
      </div>
      <div class="section-title">设置</div>
      <div class="menu-list">
        <div class="menu-item" onclick="ProfilePage.changeName()"><span>✏️ 修改昵称</span><span class="menu-value">${userName || '未设置'}</span></div>
        <div class="menu-item" onclick="ProfilePage.exportData()"><span>📤 导出数据</span><span class="menu-arrow">›</span></div>
        <div class="menu-item" onclick="ProfilePage.clearData()"><span>🗑️ 清除所有数据</span><span class="menu-arrow" style="color:#c47070">›</span></div>
      </div>
      <div class="section-title">关于</div>
      <div class="card" style="text-align:center">
        <span style="font-size:18px;font-weight:600">钢铁玫瑰 Iron Rose</span>
        <span class="text-dim" style="display:block;margin-top:8px">v1.0.0 · 力量训练日记</span>
      </div>
    `;
  },

  onAvatarPicked(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 200;
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d');
        const s = Math.min(img.width, img.height);
        const sx = (img.width - s) / 2, sy = (img.height - s) / 2;
        ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
        localStorage.setItem('userAvatar', canvas.toDataURL('image/jpeg', 0.8));
        App.showToast('头像已更新');
        App.switchTab('profile');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  },

  changeName() {
    const name = prompt('输入你的昵称:', localStorage.getItem('userName') || '');
    if (name !== null) {
      localStorage.setItem('userName', name);
      App.switchTab('profile');
    }
  },

  exportData() {
    const records = localStorage.getItem('trainingRecords') || '[]';
    const body = localStorage.getItem('bodyMeasurements') || '[]';
    const data = JSON.stringify({ trainingRecords: JSON.parse(records), bodyMeasurements: JSON.parse(body) }, null, 2);
    navigator.clipboard.writeText(data).then(() => App.showToast('数据已复制到剪贴板')).catch(() => App.showToast('导出失败'));
  },

  clearData() {
    if (!confirm('确定清除所有训练数据？此操作不可撤销！')) return;
    localStorage.removeItem('trainingRecords');
    localStorage.removeItem('bodyMeasurements');
    localStorage.removeItem('exerciseMemory');
    App.showToast('已清除');
    App.switchTab('home');
  },
};
