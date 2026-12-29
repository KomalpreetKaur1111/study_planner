const form = document.getElementById("subject-form");
const nameInput = document.getElementById("name");
const deadlineInput = document.getElementById("deadline");
const container = document.getElementById("subjects");
const emptyText = document.getElementById("empty");

let subjects = load();

function load() {
  try {
    return JSON.parse(localStorage.getItem("subjects")) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem("subjects", JSON.stringify(subjects));
  } catch {
    // Storage is blocked: the app still works until the page is closed
  }
}

// Save the data, then redraw the page
function update() {
  save();
  render();
}

// Create an HTML element with optional text and class
function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text; // textContent stops HTML injection
  element.className = className;
  return element;
}

function daysLeftText(deadline) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(deadline + "T00:00:00");
  const days = Math.round((due - today) / (1000 * 60 * 60 * 24));

  if (days < 0) return "Overdue by " + -days + " day(s)";
  if (days === 0) return "Due today";
  return days + " day(s) left";
}

function subjectCard(subject) {
  const card = make("section", "", "card");

  const header = make("div", "", "row");
  const deleteButton = make("button", "Delete", "delete");
  deleteButton.addEventListener("click", () => {
    if (!confirm("Delete " + subject.name + "?")) return;
    subjects = subjects.filter(s => s !== subject);
    update();
  });
  header.append(make("h2", subject.name), deleteButton);

  const dueText = daysLeftText(subject.deadline);
  const due = make("p", dueText, dueText.startsWith("Overdue") ? "due late" : "due");

  // Progress = finished topics out of all topics
  const doneCount = subject.topics.filter(t => t.done).length;
  const total = subject.topics.length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const bar = make("progress");
  bar.max = 100;
  bar.value = percent;
  const percentText = make("p", percent + "% done (" + doneCount + "/" + total + ")", "percent");

  const list = make("ul");
  subject.topics.forEach(topic => {
    const item = make("li", "", topic.done ? "done" : "");
    const label = make("label");
    const checkbox = make("input");
    checkbox.type = "checkbox";
    checkbox.checked = topic.done;
    checkbox.addEventListener("change", () => {
      topic.done = checkbox.checked;
      update();
    });
    label.append(checkbox, make("span", topic.title));
    item.appendChild(label);
    list.appendChild(item);
  });

  const topicForm = make("form", "", "topic-form");
  const topicInput = make("input");
  topicInput.type = "text";
  topicInput.placeholder = "Add a topic";
  topicInput.required = true;
  topicForm.append(topicInput, make("button", "Add"));
  topicForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = topicInput.value.trim();
    if (!title) return;
    subject.topics.push({ title, done: false });
    update();
  });

  card.append(header, due, bar, percentText, list, topicForm);
  return card;
}

function render() {
  container.innerHTML = "";
  // Nearest deadline first
  subjects.sort((a, b) => a.deadline.localeCompare(b.deadline));
  subjects.forEach(subject => container.appendChild(subjectCard(subject)));
  emptyText.hidden = subjects.length > 0;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  subjects.push({ name, deadline: deadlineInput.value, topics: [] });
  form.reset();
  update();
});

render();