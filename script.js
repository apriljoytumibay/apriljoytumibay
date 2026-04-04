const STORAGE_KEY = "timesheet-entries-v1";

const form = document.getElementById("entry-form");
const entriesBody = document.getElementById("entries-body");
const totalHoursElement = document.getElementById("total-hours");
const clearAllButton = document.getElementById("clear-all");
const downloadButton = document.getElementById("download");
const rowTemplate = document.getElementById("row-template");

const fields = {
  date: document.getElementById("date"),
  project: document.getElementById("project"),
  task: document.getElementById("task"),
  start: document.getElementById("start"),
  end: document.getElementById("end"),
  breakMinutes: document.getElementById("break"),
};

let entries = loadEntries();
renderEntries();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const entry = {
    id: crypto.randomUUID(),
    date: fields.date.value,
    project: fields.project.value.trim(),
    task: fields.task.value.trim(),
    start: fields.start.value,
    end: fields.end.value,
    breakMinutes: Number(fields.breakMinutes.value),
  };

  const hours = calculateHours(entry.start, entry.end, entry.breakMinutes);
  if (hours <= 0) {
    alert("End time must be later than start time after break deduction.");
    return;
  }

  entry.hours = hours;
  entries.push(entry);
  persistEntries();
  renderEntries();
  form.reset();
});

entriesBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-delete]");
  if (!button) {
    return;
  }

  const row = button.closest("tr");
  const id = row?.dataset.id;
  entries = entries.filter((entry) => entry.id !== id);
  persistEntries();
  renderEntries();
});

clearAllButton.addEventListener("click", () => {
  if (!entries.length) {
    return;
  }

  entries = [];
  persistEntries();
  renderEntries();
});

downloadButton.addEventListener("click", () => {
  if (!entries.length) {
    return;
  }

  const header = ["Date", "Project", "Task", "Start", "End", "BreakMinutes", "Hours"];
  const rows = entries.map((entry) => [
    entry.date,
    escapeCsv(entry.project),
    escapeCsv(entry.task),
    entry.start,
    entry.end,
    entry.breakMinutes,
    entry.hours.toFixed(2),
  ]);

  const csv = [header, ...rows].map((row) => row.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "timesheet.csv";
  link.click();
  URL.revokeObjectURL(url);
});

function calculateHours(start, end, breakMinutes) {
  const startMinutes = toMinutes(start);
  const endMinutes = toMinutes(end);
  const total = endMinutes - startMinutes - breakMinutes;
  return Number((total / 60).toFixed(2));
}

function toMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function loadEntries() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    return [];
  }

  try {
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function renderEntries() {
  entriesBody.innerHTML = "";

  let total = 0;
  for (const entry of entries) {
    total += Number(entry.hours);

    const fragment = rowTemplate.content.cloneNode(true);
    const row = fragment.querySelector("tr");
    row.dataset.id = entry.id;

    row.querySelector("[data-date]").textContent = entry.date;
    row.querySelector("[data-project]").textContent = entry.project;
    row.querySelector("[data-task]").textContent = entry.task;
    row.querySelector("[data-start]").textContent = entry.start;
    row.querySelector("[data-end]").textContent = entry.end;
    row.querySelector("[data-break]").textContent = `${entry.breakMinutes} min`;
    row.querySelector("[data-hours]").textContent = Number(entry.hours).toFixed(2);

    entriesBody.appendChild(fragment);
  }

  totalHoursElement.textContent = total.toFixed(2);
}

function escapeCsv(value) {
  const normalized = String(value).replaceAll('"', '""');
  return `"${normalized}"`;
}
