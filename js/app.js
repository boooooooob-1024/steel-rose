/**
 * 钢铁玫瑰 · 主应用逻辑（网页版）
 */
const App = {
  currentTab: 'home',
  currentPage: null, // non-tab page

  init() {
    this.initDefaultExercises();
    this.switchTab('home');
  },

  initDefaultExercises() {
    if (localStorage.getItem('defaultExercises')) return;
    const defaults = [
      { name:'平板杠铃卧推', category:'chest', categoryName:'胸部', icon:'🏋️' },
      { name:'上斜杠铃卧推', category:'chest', categoryName:'胸部', icon:'🏋️' },
      { name:'下斜杠铃卧推', category:'chest', categoryName:'胸部', icon:'🏋️' },
      { name:'平板哑铃卧推', category:'chest', categoryName:'胸部', icon:'🏋️' },
      { name:'上斜哑铃卧推', category:'chest', categoryName:'胸部', icon:'🏋️' },
      { name:'哑铃飞鸟', category:'chest', categoryName:'胸部', icon:'🦅' },
      { name:'蝴蝶机夹胸', category:'chest', categoryName:'胸部', icon:'🦋' },
      { name:'双杠臂屈伸', category:'chest', categoryName:'胸部', icon:'💪' },
      { name:'绳索夹胸', category:'chest', categoryName:'胸部', icon:'⚡' },
      { name:'俯卧撑', category:'chest', categoryName:'胸部', icon:'💪' },
      { name:'引体向上', category:'back', categoryName:'背部', icon:'🧗' },
      { name:'杠铃划船', category:'back', categoryName:'背部', icon:'🚣' },
      { name:'高位下拉', category:'back', categoryName:'背部', icon:'⬇️' },
      { name:'坐姿划船', category:'back', categoryName:'背部', icon:'🚣' },
      { name:'单臂哑铃划船', category:'back', categoryName:'背部', icon:'💪' },
      { name:'直臂下压', category:'back', categoryName:'背部', icon:'⬇️' },
      { name:'硬拉', category:'back', categoryName:'背部', icon:'🏋️' },
      { name:'山羊挺身', category:'back', categoryName:'背部', icon:'🐐' },
      { name:'杠铃深蹲', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'前蹲', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'腿举', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'罗马尼亚硬拉', category:'legs', categoryName:'腿部', icon:'🏋️' },
      { name:'保加利亚分腿蹲', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'腿弯举', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'腿屈伸', category:'legs', categoryName:'腿部', icon:'🦵' },
      { name:'臀桥', category:'legs', categoryName:'腿部', icon:'🍑' },
      { name:'臀推', category:'legs', categoryName:'腿部', icon:'🍑' },
      { name:'坐姿提踵', category:'legs', categoryName:'腿部', icon:'🦶' },
      { name:'杠铃实力推举', category:'shoulders', categoryName:'肩部', icon:'🏋️' },
      { name:'哑铃推举', category:'shoulders', categoryName:'肩部', icon:'🏋️' },
      { name:'哑铃侧平举', category:'shoulders', categoryName:'肩部', icon:'🦅' },
      { name:'哑铃前平举', category:'shoulders', categoryName:'肩部', icon:'🤲' },
      { name:'俯身飞鸟', category:'shoulders', categoryName:'肩部', icon:'🦅' },
      { name:'面拉', category:'shoulders', categoryName:'肩部', icon:'🎯' },
      { name:'杠铃提拉', category:'shoulders', categoryName:'肩部', icon:'🏋️' },
      { name:'阿诺德推举', category:'shoulders', categoryName:'肩部', icon:'💪' },
      { name:'杠铃弯举', category:'arms', categoryName:'手臂', icon:'💪' },
      { name:'哑铃弯举', category:'arms', categoryName:'手臂', icon:'💪' },
      { name:'锤式弯举', category:'arms', categoryName:'手臂', icon:'🔨' },
      { name:'绳索下压', category:'arms', categoryName:'手臂', icon:'⬇️' },
      { name:'窄距卧推', category:'arms', categoryName:'手臂', icon:'🏋️' },
      { name:'过头臂屈伸', category:'arms', categoryName:'手臂', icon:'💪' },
      { name:'集中弯举', category:'arms', categoryName:'手臂', icon:'🎯' },
      { name:'卷腹', category:'core', categoryName:'核心', icon:'🔄' },
      { name:'悬垂举腿', category:'core', categoryName:'核心', icon:'🦵' },
      { name:'平板支撑', category:'core', categoryName:'核心', icon:'📋' },
      { name:'俄罗斯转体', category:'core', categoryName:'核心', icon:'🔄' },
      { name:'死虫式', category:'core', categoryName:'核心', icon:'🐛' },
      { name:'绳索卷腹', category:'core', categoryName:'核心', icon:'⚡' },
    ];
    localStorage.setItem('defaultExercises', JSON.stringify(defaults));
  },

  async switchTab(tab) {
    this.currentTab = tab;
    this.currentPage = null;
    const container = document.getElementById('page-content');
    const tabs = document.querySelectorAll('.tab-item');
    tabs.forEach(t => t.classList.remove('active'));
    const activeTab = document.querySelector(`.tab-item[data-tab="${tab}"]`);
    if (activeTab) activeTab.classList.add('active');

    // Show back button for non-tab pages
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.style.display = 'none';

    switch (tab) {
      case 'home': await HomePage.render(container); break;
      case 'calendar': await CalendarPage.render(container); break;
      case 'visualize': await VisualizePage.render(container); break;
      case 'profile': await ProfilePage.render(container); break;
    }
  },

  async navigate(page, params) {
    this.currentPage = page;
    const container = document.getElementById('page-content');
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.style.display = 'block';

    switch (page) {
      case 'exercises': await ExercisesPage.render(container); break;
      case 'log': await LogPage.render(container, params); break;
      case 'report': await ReportPage.render(container); break;
      case 'body': await BodyPage.render(container); break;
    }
  },

  goBack() {
    if (this.currentPage) {
      this.currentPage = null;
      this.switchTab(this.currentTab);
    }
  },

  showToast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => { t.classList.add('show'); }, 10);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 1800);
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());
