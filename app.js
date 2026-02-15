const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const monthLabel = document.getElementById('monthLabel');
const calendarGrid = document.getElementById('calendarGrid');
const todayLabel = document.getElementById('todayLabel');
const todayList = document.getElementById('todayList');
const eventTemplate = document.getElementById('eventTemplate');

const now = new Date();
let currentYear = now.getFullYear();
let currentMonth = now.getMonth();

const events = [
  {
    title: '产品周会',
    date: formatDateKey(now),
    time: '09:30',
  },
  {
    title: '一对一沟通',
    date: formatDateKey(now),
    time: '16:00',
  },
];

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseQuickInput(raw) {
  const text = raw.trim();
  if (!text) return null;

  const tomorrow = /明天/.test(text);
  const dayAfter = /后天/.test(text);
  const hourMatch = text.match(/(\d{1,2})\s*点/);

  const date = new Date();
  if (tomorrow) date.setDate(date.getDate() + 1);
  if (dayAfter) date.setDate(date.getDate() + 2);

  const hour = hourMatch ? Math.min(23, Number(hourMatch[1])) : 9;
  const minute = /半/.test(text) ? 30 : 0;
  const time = `${`${hour}`.padStart(2, '0')}:${`${minute}`.padStart(2, '0')}`;

  const title = text
    .replace(/(明天|后天|今天)/g, '')
    .replace(/(上午|下午|晚上)?\s*\d{1,2}\s*点(半)?/g, '')
    .trim() || '未命名事项';

  return {
    title,
    date: formatDateKey(date),
    time,
  };
}

function renderCalendar() {
  calendarGrid.innerHTML = '';

  weekdays.forEach((day) => {
    const headerCell = document.createElement('div');
    headerCell.className = 'cell cell--head';
    headerCell.textContent = day;
    calendarGrid.appendChild(headerCell);
  });

  const firstDay = new Date(currentYear, currentMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const startDate = new Date(firstDay);
  startDate.setDate(startDate.getDate() - startOffset);

  for (let i = 0; i < 42; i += 1) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);

    const key = formatDateKey(date);
    const dayEvents = events.filter((event) => event.date === key);

    const cell = document.createElement('div');
    cell.className = 'cell';
    if (date.getMonth() !== currentMonth) cell.classList.add('cell--muted');
    if (key === formatDateKey(now)) cell.classList.add('cell--today');

    const label = document.createElement('span');
    label.className = 'date-label';
    label.textContent = date.getDate();
    cell.appendChild(label);

    dayEvents.slice(0, 3).forEach(() => {
      const dot = document.createElement('span');
      dot.className = 'dot';
      cell.appendChild(dot);
    });

    calendarGrid.appendChild(cell);
  }

  monthLabel.textContent = `${currentYear} 年 ${currentMonth + 1} 月`;
}

function renderTodayAgenda() {
  const key = formatDateKey(now);
  todayList.innerHTML = '';
  const list = events
    .filter((event) => event.date === key)
    .sort((a, b) => a.time.localeCompare(b.time));

  if (!list.length) {
    const item = document.createElement('li');
    item.className = 'event-item';
    item.innerHTML = '<p class="event-time">空闲</p><p class="event-title">今天还没有安排，输入一句话试试看。</p>';
    todayList.appendChild(item);
    return;
  }

  list.forEach((event) => {
    const node = eventTemplate.content.cloneNode(true);
    node.querySelector('.event-time').textContent = event.time;
    node.querySelector('.event-title').textContent = event.title;
    todayList.appendChild(node);
  });
}

function boot() {
  todayLabel.textContent = now.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  renderCalendar();
  renderTodayAgenda();
}

document.getElementById('prevMonth').addEventListener('click', () => {
  currentMonth -= 1;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear -= 1;
  }
  renderCalendar();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  currentMonth += 1;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear += 1;
  }
  renderCalendar();
});

document.getElementById('quickAddForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('quickInput');
  const parsed = parseQuickInput(input.value);
  if (!parsed) return;

  events.push(parsed);
  input.value = '';

  renderCalendar();
  renderTodayAgenda();
});

boot();
