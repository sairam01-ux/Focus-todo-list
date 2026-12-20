const STORAGE_KEY = "focus-todo-tasks-v1";
const WEEKLY_STORAGE_KEY = "focus-todo-weekly-v1";
const POINTS_PER_TASK = 10;

const TIERS = [
  { name: "Bronze", min: 30, icon: "🥉" },
  { name: "Silver", min: 80, icon: "🥈" },
  { name: "Gold", min: 150, icon: "🥇" },
  { name: "Platinum", min: 250, icon: "💎" },
  { name: "Diamond", min: 400, icon: "👑" },
];

const elements = {
  form: document.getElementById("taskForm"),
  input: document.getElementById("taskInput"),
  addButton: document.getElementById("addButton"),
  list: document.getElementById("taskList"),
  emptyState: document.getElementById("emptyState"),
  emptyTitle: document.getElementById("emptyTitle"),
  emptyHint: document.getElementById("emptyHint"),
  summary: document.getElementById("summary"),
  clearCompleted: document.getElementById("clearCompleted"),
  progressTrack: document.getElementById("progressTrack"),
  progressBar: document.getElementById("progressBar"),
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toastMessage"),
  undoButton: document.getElementById("undoButton"),
  dismissToast: document.getElementById("dismissToast"),
  filterButtons: Array.from(document.querySelectorAll(".filter")),
  counts: {
    all: document.querySelector('[data-count="all"]'),
    active: document.querySelector('[data-count="active"]'),
    completed: document.querySelector('[data-count="completed"]'),
  },
  rankBadge: document.getElementById("rankBadge"),
  rankHeading: document.getElementById("rankHeading"),
  rankPoints: document.getElementById("rankPoints"),
  rankNotice: document.getElementById("rankNotice"),
  rankProgressBar: document.getElementById("rankProgressBar"),
  rankNext: document.getElementById("rankNext"),
  weekTasks: document.getElementById("weekTasks"),
  weekDays: document.getElementById("weekDays"),
  weekLeft: document.getElementById("weekLeft"),
  bestRank: document.getElementById("bestRank"),
  rankToggle: document.getElementById("rankToggle"),
  rankDetails: document.getElementById("rankDetails"),
  rewards: document.getElementById("rewards"),
  weekHistory: document.getElementById("weekHistory"),
};

let tasks = loadTasks();
let weekly = loadWeekly();
let currentFilter = "all";
let currentWeekKey = getWeekInfo().key;
let restoreSnapshot = null;
let undoTimer = null;
let hideTimer = null;
let rankNoticeTimer = null;
let pendingWeeklyNotice = null;

function createId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatDate(date) {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfWeek(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  const mondayOffset = (value.getDay() + 6) % 7;
  value.setDate(value.getDate() - mondayOffset);
  return value;
}

function endOfWeek(start) {
  const value = new Date(start);
  value.setDate(value.getDate() + 6);
  value.setHours(23, 59, 59, 999);
  return value;
}

function getWeekInfo(date = new Date()) {
  const start = startOfWeek(date);
  return { key: formatDate(start), start, end: endOfWeek(start) };
}

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((task) => task && typeof task.text === "string")
      .map((task) => ({
        id: String(task.id ?? createId()),
        text: task.text.slice(0, 120),
        completed: Boolean(task.completed),
        createdAt: Number(task.createdAt) || Date.now(),
        completedAt: Number(task.completedAt) || (task.completed ? Number(task.createdAt) || Date.now() : null),
        awarded: Boolean(task.awarded) || Boolean(task.completed),
      }));
  } catch (error) {
    console.warn("Could not load saved tasks:", error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn("Could not save tasks:", error);
  }
}

function loadWeekly() {
  try {
    const stored = localStorage.getItem(WEEKLY_STORAGE_KEY);
    if (!stored) return { events: [], weeks: [] };

    const parsed = JSON.parse(stored);
    const events = Array.isArray(parsed.events)
      ? parsed.events
          .filter(
            (event) =>
              event &&
              typeof event.weekKey === "string" &&
              Number.isFinite(Number(event.completedAt)),
          )
          .map((event) => ({
            id: String(event.id ?? createId()),
            taskId: String(event.taskId ?? ""),
            text: String(event.text ?? "").slice(0, 120),
            completedAt: Number(event.completedAt),
            weekKey: String(event.weekKey),
          }))
      : [];

    const weeks = Array.isArray(parsed.weeks)
      ? parsed.weeks
          .filter((week) => week && typeof week.weekKey === "string")
          .map((week) => ({
            weekKey: String(week.weekKey),
            start: String(week.start ?? week.weekKey),
            end: String(week.end ?? week.weekKey),
            points: Number(week.points) || 0,
            tasks: Number(week.tasks) || 0,
            days: Number(week.days) || 0,
            rankIndex: Number(week.rankIndex) || 0,
            rankName: String(week.rankName ?? "Unranked"),
            rankIcon: String(week.rankIcon ?? "○"),
          }))
      : [];

    return { events, weeks };
  } catch (error) {
    console.warn("Could not load weekly data:", error);
    return { events: [], weeks: [] };
  }
}

function saveWeekly() {
  try {
    localStorage.setItem(WEEKLY_STORAGE_KEY, JSON.stringify(weekly));
  } catch (error) {
    console.warn("Could not save weekly data:", error);
  }
}

function getTierIndex(points) {
  let index = 0;
  TIERS.forEach((tier, tierIndex) => {
    if (points >= tier.min) index = tierIndex + 1;
  });
  return index;
}

function getTier(index) {
  if (index === 0) return { name: "Unranked", min: 0, icon: "○" };
  return TIERS[index - 1];
}

function getRank(points) {
  const index = getTierIndex(points);
  const tier = getTier(index);
  return {
    index,
    name: tier.name,
    min: tier.min,
    icon: tier.icon,
    next: index < TIERS.length ? TIERS[index] : null,
  };
}

function getWeekEvents(key = currentWeekKey) {
  return weekly.events.filter((event) => event.weekKey === key);
}

function currentWeekPoints() {
  return getWeekEvents().length * POINTS_PER_TASK;
}

function buildWeekRecord(key) {
  const events = getWeekEvents(key);
  const points = events.length * POINTS_PER_TASK;
  const days = new Set(events.map((event) => formatDate(new Date(event.completedAt)))).size;
  const rank = getRank(points);
  const start = new Date(`${key}T00:00:00`);

  return {
    weekKey: key,
    start: formatDate(start),
    end: formatDate(endOfWeek(start)),
    points,
    tasks: events.length,
    days,
    rankIndex: rank.index,
    rankName: rank.name,
    rankIcon: rank.icon,
  };
}

function rolloverWeek() {
  const info = getWeekInfo();
  if (info.key === currentWeekKey) return;

  const oldKeys = [...new Set(weekly.events.map((event) => event.weekKey))].filter(
    (key) => key !== info.key,
  );

  oldKeys.forEach((key) => {
    if (weekly.weeks.some((week) => week.weekKey === key)) return;
    weekly.weeks.push(buildWeekRecord(key));
  });

  weekly.events = weekly.events.filter((event) => event.weekKey === info.key);
  weekly.weeks.sort((a, b) => b.weekKey.localeCompare(a.weekKey));
  weekly.weeks = weekly.weeks.slice(0, 26);
  currentWeekKey = info.key;
  saveWeekly();

  if (oldKeys.length > 0 && weekly.weeks.length > 0) {
    const latest = weekly.weeks[0];
    pendingWeeklyNotice = `Week complete! ${latest.rankIcon} ${latest.rankName} - ${latest.points} pts.`;
  }
}

function awardCompletion(task) {
  if (task.awarded) return false;

  task.awarded = true;
  task.completedAt = Date.now();

  weekly.events.push({
    id: createId(),
    taskId: task.id,
    text: task.text,
    completedAt: task.completedAt,
    weekKey: getWeekInfo().key,
  });

  saveWeekly();
  return true;
}

function showRankNotice(text) {
  clearTimeout(rankNoticeTimer);
  elements.rankNotice.textContent = text;
  elements.rankNotice.hidden = false;
  rankNoticeTimer = setTimeout(() => {
    elements.rankNotice.hidden = true;
  }, 3500);
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task${task.completed ? " is-complete" : ""}`;
  item.dataset.id = task.id;

  const check = document.createElement("button");
  check.type = "button";
  check.className = "task-check";
  check.textContent = "✓";
  check.setAttribute("aria-pressed", String(task.completed));
  check.setAttribute(
    "aria-label",
    task.completed
      ? `Mark "${task.text}" as active`
      : `Mark "${task.text}" as complete`,
  );

  const label = document.createElement("span");
  label.className = "task-text";
  label.textContent = task.text;
  label.title = "Double-click to edit";

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "edit";
  editButton.textContent = "✎";
  editButton.setAttribute("aria-label", `Edit "${task.text}"`);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `Delete "${task.text}"`);

  actions.append(editButton, deleteButton);
  item.append(check, label, actions);

  check.addEventListener("click", () => toggleTask(task.id));
  editButton.addEventListener("click", () => startEdit(item, task));
  deleteButton.addEventListener("click", () => deleteTask(task.id));
  label.addEventListener("dblclick", () => startEdit(item, task));

  return item;
}

function startEdit(item, task) {
  if (item.querySelector(".edit-input")) return;

  const label = item.querySelector(".task-text");
  const input = document.createElement("input");
  input.type = "text";
  input.className = "edit-input";
  input.maxLength = 120;
  input.value = task.text;
  input.setAttribute("aria-label", "Edit task");

  label.replaceWith(input);
  input.focus();
  input.select();

  let finished = false;
  const finish = (shouldSave) => {
    if (finished) return;
    finished = true;

    const nextText = input.value.trim();
    if (shouldSave && nextText) {
      updateTask(task.id, nextText);
    } else {
      render();
    }
  };

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      finish(false);
    }
  });

  input.addEventListener("blur", () => finish(true));
}

function addTask(text) {
  tasks.unshift({
    id: createId(),
    text,
    completed: false,
    createdAt: Date.now(),
    completedAt: null,
    awarded: false,
  });
  saveTasks();
  render();

  const firstItem = elements.list.firstElementChild;
  if (firstItem) firstItem.classList.add("is-entering");
}

function updateTask(id, text) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  task.text = text;
  saveTasks();
  render();
}

function toggleTask(id) {
  rolloverWeek();

  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  const beforeRank = getRank(currentWeekPoints());
  task.completed = !task.completed;

  if (task.completed) {
    awardCompletion(task);
    const afterRank = getRank(currentWeekPoints());
    if (afterRank.index > beforeRank.index) {
      showRankNotice(`Rank up! ${afterRank.icon} ${afterRank.name} unlocked.`);
    }
  }

  saveTasks();
  render();
}

function deleteTask(id) {
  const snapshot = tasks.slice();
  tasks = tasks.filter((task) => task.id !== id);
  if (tasks.length === snapshot.length) return;

  saveTasks();
  render();
  showUndo("Task deleted", snapshot);
}

function clearCompleted() {
  const count = tasks.filter((task) => task.completed).length;
  if (count === 0) return;

  const snapshot = tasks.slice();
  tasks = tasks.filter((task) => !task.completed);

  saveTasks();
  render();
  showUndo(`${count} task${count === 1 ? "" : "s"} cleared`, snapshot);
}

function showUndo(message, snapshot) {
  restoreSnapshot = snapshot;
  elements.toastMessage.textContent = message;

  clearTimeout(undoTimer);
  clearTimeout(hideTimer);
  elements.toast.hidden = false;
  requestAnimationFrame(() => elements.toast.classList.add("is-visible"));

  undoTimer = setTimeout(hideUndo, 5000);
}

function hideUndo() {
  clearTimeout(undoTimer);
  clearTimeout(hideTimer);
  elements.toast.classList.remove("is-visible");
  restoreSnapshot = null;

  hideTimer = setTimeout(() => {
    elements.toast.hidden = true;
  }, 220);
}

function undo() {
  if (!restoreSnapshot) return;

  tasks = restoreSnapshot;
  restoreSnapshot = null;
  saveTasks();
  render();
  hideUndo();
}

function setFilter(filter) {
  currentFilter = filter;

  elements.filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  render();
}

function updateMeta(visibleCount) {
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const percent = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  elements.counts.all.textContent = String(tasks.length);
  elements.counts.active.textContent = String(active);
  elements.counts.completed.textContent = String(completed);

  elements.progressBar.style.width = `${percent}%`;
  elements.progressTrack.setAttribute("aria-valuenow", String(percent));

  elements.clearCompleted.disabled = completed === 0;

  if (tasks.length === 0) {
    elements.summary.textContent = "No tasks yet";
  } else if (active === 0) {
    elements.summary.textContent = "All tasks complete - nice work!";
  } else {
    elements.summary.textContent = `${active} task${active === 1 ? "" : "s"} remaining`;
  }

  elements.emptyState.hidden = visibleCount > 0;
  if (visibleCount > 0) return;

  const messages = {
    all: ["Nothing here yet", "Add your first task above to get started."],
    active: ["All caught up", "No active tasks. Enjoy the calm."],
    completed: ["No completed tasks yet", "Finish a task and it will show up here."],
  };

  const [title, hint] = messages[currentFilter];
  elements.emptyTitle.textContent = title;
  elements.emptyHint.textContent = hint;
}

function updateRankUI() {
  rolloverWeek();

  const info = getWeekInfo();
  const events = getWeekEvents(info.key);
  const points = events.length * POINTS_PER_TASK;
  const rank = getRank(points);
  const days = new Set(events.map((event) => formatDate(new Date(event.completedAt)))).size;
  const daysLeft = Math.max(0, Math.ceil((info.end - new Date()) / 86400000));
  const next = rank.next;
  const progress = next
    ? Math.min(100, Math.max(0, ((points - rank.min) / (next.min - rank.min)) * 100))
    : 100;

  elements.rankBadge.textContent = rank.icon;
  elements.rankHeading.textContent = rank.name;
  elements.rankPoints.textContent = `${points} pts`;
  elements.rankProgressBar.style.width = `${progress}%`;
  elements.rankNext.textContent = next
    ? `${next.min - points} pts to ${next.name} ${next.icon}`
    : `Top tier reached - ${rank.name} ${rank.icon}`;
  elements.weekTasks.textContent = String(events.length);
  elements.weekDays.textContent = String(days);
  elements.weekLeft.textContent = String(daysLeft);

  if (points === 0 && weekly.weeks.length === 0) {
    elements.bestRank.textContent = "--";
  } else {
    const allRanks = [
      { index: rank.index, name: rank.name, icon: rank.icon },
      ...weekly.weeks.map((week) => ({
        index: week.rankIndex,
        name: week.rankName,
        icon: week.rankIcon,
      })),
    ];
    const best = allRanks.reduce((top, item) => (item.index > top.index ? item : top));
    elements.bestRank.textContent = `${best.icon} ${best.name}`.trim();
  }

  elements.rewards.replaceChildren();
  TIERS.forEach((tier) => {
    const tierIndex = TIERS.indexOf(tier) + 1;
    const unlocked =
      points >= tier.min || weekly.weeks.some((week) => week.rankIndex >= tierIndex);

    const chip = document.createElement("span");
    chip.className = `reward${unlocked ? " is-unlocked" : ""}`;

    const icon = document.createElement("span");
    icon.className = "reward-icon";
    icon.textContent = unlocked ? tier.icon : "🔒";

    const label = document.createElement("span");
    label.textContent = unlocked ? tier.name : `${tier.name} ${tier.min}`;

    chip.append(icon, label);
    elements.rewards.appendChild(chip);
  });

  elements.weekHistory.replaceChildren();
  if (weekly.weeks.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-history";
    emptyItem.textContent = "No completed weeks yet.";
    elements.weekHistory.appendChild(emptyItem);
  } else {
    weekly.weeks.forEach((week) => {
      const item = document.createElement("li");

      const label = document.createElement("span");
      label.className = "week-label";
      label.textContent = `${week.start} to ${week.end}`;

      const result = document.createElement("span");
      result.className = "week-rank";
      result.textContent = `${week.rankIcon} ${week.rankName} - ${week.points} pts`;

      item.append(label, result);
      elements.weekHistory.appendChild(item);
    });
  }

  if (pendingWeeklyNotice) {
    showRankNotice(pendingWeeklyNotice);
    pendingWeeklyNotice = null;
  }
}

function render() {
  const visibleTasks = getVisibleTasks();
  elements.list.replaceChildren();

  visibleTasks.forEach((task) => {
    elements.list.appendChild(createTaskElement(task));
  });

  updateMeta(visibleTasks.length);
  updateRankUI();
}

function isTypingTarget(target) {
  return (
    target instanceof HTMLElement &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable)
  );
}

function submitTask() {
  const text = elements.input.value.trim();
  if (!text) {
    elements.input.focus();
    return;
  }

  addTask(text);
  elements.input.value = "";
  elements.input.focus();
}

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitTask();
});

elements.addButton.addEventListener("click", (event) => {
  event.preventDefault();
  submitTask();
});

elements.input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    submitTask();
  }
});

elements.clearCompleted.addEventListener("click", clearCompleted);
elements.undoButton.addEventListener("click", undo);
elements.dismissToast.addEventListener("click", hideUndo);

elements.rankToggle.addEventListener("click", () => {
  const expanded = elements.rankToggle.getAttribute("aria-expanded") === "true";
  elements.rankToggle.setAttribute("aria-expanded", String(!expanded));
  elements.rankDetails.hidden = expanded;
});

elements.filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !isTypingTarget(event.target)) {
    event.preventDefault();
    elements.input.focus();
  }

  if (
    event.key === "Escape" &&
    !isTypingTarget(event.target) &&
    !elements.toast.hidden
  ) {
    hideUndo();
  }
});

render();
