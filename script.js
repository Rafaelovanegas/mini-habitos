// Clave para nombres de hábitos
const CONFIG_KEY = "miniHabitosConfig";
// Prefijo para datos diarios
const DAY_KEY_PREFIX = "miniHabitosDay-";

const todayDateEl = document.getElementById("today-date");
const progressTextEl = document.getElementById("progress-text");
const resetTodayBtn = document.getElementById("reset-today");

// 1. Fecha de hoy en formato legible
function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTodayHuman() {
  const now = new Date();
  return now.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

// 2. Configuración de hábitos (nombres)
function loadConfig() {
  const saved = localStorage.getItem(CONFIG_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn("No se pudo parsear config, usando por defecto");
    }
  }
  // Por defecto
  return {
    habits: [
      "Leer 10 minutos",
      "Mover el cuerpo",
      "Respirar consciente 1 min"
    ]
  };
}

function saveConfig(config) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

// 3. Datos de hoy (qué hábitos están hechos)
function loadTodayData() {
  const key = DAY_KEY_PREFIX + getTodayKey();
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.warn("No se pudo parsear día, usando vacío");
    }
  }
  return {
    done: [] // array de IDs de hábitos completados
  };
}

function saveTodayData(dayData) {
  const key = DAY_KEY_PREFIX + getTodayKey();
  localStorage.setItem(key, JSON.stringify(dayData));
}

// 4. Sincronizar UI con datos
function render(config, dayData) {
  // Fecha
  todayDateEl.textContent =
    formatTodayHuman().charAt(0).toUpperCase() +
    formatTodayHuman().slice(1);

  // Nombres en campos editables
  const labels = document.querySelectorAll(".habit-label");
  labels.forEach((labelEl, index) => {
    labelEl.textContent = config.habits[index] || `Hábito ${index + 1}`;
  });

  // Nombres en filas de hoy
  config.habits.forEach((name, id) => {
    const rowNameEl = document.getElementById(`habit-row-name-${id}`);
    if (rowNameEl) {
      rowNameEl.textContent = name;
    }
  });

  // Estado de completado
  const rows = document.querySelectorAll(".habit-row");
  rows.forEach((row) => {
    const habitId = Number(row.dataset.habitId);
    const isDone = dayData.done.includes(habitId);
    if (isDone) {
      row.classList.add("done");
      const btn = row.querySelector(".habit-toggle");
      btn.textContent = "Hecho ✔";
    } else {
      row.classList.remove("done");
      const btn = row.querySelector(".habit-toggle");
      btn.textContent = "Marcar hecho";
    }
  });

  // Progreso
  const total = config.habits.length;
  const completed = dayData.done.length;
  progressTextEl.textContent = `${completed} de ${total} mini hábitos completados hoy`;
}

// 5. Listeners para cambios de nombre
function setupNameEditing(config, dayData) {
  const labels = document.querySelectorAll(".habit-label");
  labels.forEach((labelEl) => {
    labelEl.addEventListener("blur", () => {
      const id = Number(labelEl.dataset.habitId);
      const newName = labelEl.textContent.trim() || `Hábito ${id + 1}`;
      config.habits[id] = newName;
      saveConfig(config);
      render(config, dayData);
    });
  });
}

// 6. Listeners para marcar hechos
function setupHabitToggle(config, dayData) {
  const rows = document.querySelectorAll(".habit-row");
  rows.forEach((row) => {
    const btn = row.querySelector(".habit-toggle");
    const habitId = Number(row.dataset.habitId);
    btn.addEventListener("click", () => {
      const index = dayData.done.indexOf(habitId);
      if (index === -1) {
        dayData.done.push(habitId);
      } else {
        dayData.done.splice(index, 1);
      }
      saveTodayData(dayData);
      render(config, dayData);
    });
  });
}

// 7. Listener para resetear el día
function setupResetToday(config, dayData) {
  resetTodayBtn.addEventListener("click", () => {
    if (confirm("¿Seguro que quieres resetear los hábitos de hoy?")) {
      dayData.done = [];
      saveTodayData(dayData);
      render(config, dayData);
    }
  });
}

// 8. Init
document.addEventListener("DOMContentLoaded", () => {
  const config = loadConfig();
  const dayData = loadTodayData();

  render(config, dayData);
  setupNameEditing(config, dayData);
  setupHabitToggle(config, dayData);
  setupResetToday(config, dayData);
});
