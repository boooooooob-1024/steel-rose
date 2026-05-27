/**
 * 钢铁玫瑰 · 工具函数（网页版）
 */
const Util = {
  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  getMonday(date) {
    const d = new Date(date);
    const day = d.getDay() || 7;
    d.setDate(d.getDate() - day + 1);
    d.setHours(0, 0, 0, 0);
    return d;
  },

  getWeekRange(date) {
    const monday = this.getMonday(date);
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);
    return {
      start: this.formatDate(monday),
      end: this.formatDate(sunday),
      monday,
      sunday,
    };
  },

  getMonthRange(year, month) {
    const start = new Date(year, month, 1);
    const end = new Date(year, month + 1, 0);
    return { start: this.formatDate(start), end: this.formatDate(end) };
  },

  getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  },

  getFirstDayOfMonth(year, month) {
    return new Date(year, month, 1).getDay();
  },

  getCurrentWeekRange() {
    return this.getWeekRange(new Date());
  },

  getCurrentMonthRange() {
    const now = new Date();
    return this.getMonthRange(now.getFullYear(), now.getMonth());
  },

  getDayOfWeekCN(dateStr) {
    const d = new Date(dateStr);
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[d.getDay()];
  },

  calcTotalVolume(records) {
    let total = 0;
    records.forEach(record => {
      (record.exercises || []).forEach(ex => {
        total += (ex.sets || 0) * (ex.reps || 0) * (ex.weight || 0);
      });
    });
    return total;
  },

  calcTrainingDays(records) {
    const days = new Set(records.map(r => r.date));
    return days.size;
  },
};
