

const STUDENT_ID = "12429581";
const API_KEY = "nYs43u5f1oGK9";
const API_BASE = "https://portal.almasar101.com/assignment/api";


const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const statusDiv = document.getElementById("status");
const list = document.getElementById("task-list");


function setStatus(message, isError = false) {
  if (!statusDiv) return;
  statusDiv.textContent = message || "";
  statusDiv.style.color = isError ? "#d9363e" : "#666666";
}


document.addEventListener("DOMContentLoaded", async function () {
  setStatus("Loading tasks...");
  try {
    const url = `${API_BASE}/get.php?stdid=${encodeURIComponent(
      STUDENT_ID
    )}&key=${encodeURIComponent(API_KEY)}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load tasks");

    const data = await res.json();

    if (data.tasks && Array.isArray(data.tasks)) {
      list.innerHTML = "";
      data.tasks.forEach((task) => renderTask(task));
    }

    setStatus("");
  } catch (err) {
    console.error(err);
    setStatus("Error loading tasks", true);
  }
});


if (form) {
  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = input.value.trim();
    if (!title) return;

    setStatus("Adding task...");

    try {
      const url = `${API_BASE}/add.php?stdid=${encodeURIComponent(
        STUDENT_ID
      )}&key=${encodeURIComponent(API_KEY)}`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title }),
      });

      if (!res.ok) throw new Error("Failed to add task");

      const data = await res.json();

      if (data.success && data.task) {
        renderTask(data.task);
        input.value = "";
        setStatus("Task added successfully");
      } else {
        throw new Error("Unexpected response from server");
      }
    } catch (err) {
      console.error(err);
      setStatus("Error adding task", true);
    }
  });
}

// ================= Render Task =================
function renderTask(task) {
  const li = document.createElement("li");
  li.className = "task-item";

  const span = document.createElement("span");
  span.textContent = task.title;

  const btn = document.createElement("button");
  btn.textContent = "Delete";

  btn.addEventListener("click", async function () {
    if (!confirm("Delete this task?")) return;

    setStatus("Deleting task...");
    try {
      const url = `${API_BASE}/delete.php?stdid=${encodeURIComponent(
        STUDENT_ID
      )}&key=${encodeURIComponent(API_KEY)}&id=${encodeURIComponent(task.id)}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to delete task");

      const data = await res.json();
      if (data.success) {
        li.remove();
        setStatus("Task deleted");
      } else {
        throw new Error("Delete failed");
      }
    } catch (err) {
      console.error(err);
      setStatus("Error deleting task", true);
    }
  });

  li.appendChild(span);
  li.appendChild(btn);
  list.appendChild(li);
}
