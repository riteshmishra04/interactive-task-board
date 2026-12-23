// Day Board: render tasks safely and handle the form, list and keyboard events.
import {
  MAX_LENGTH, FILTERS, addTask, toggleTask, editTask, removeTask, clearDone, filterTasks, leftText,
} from './tasks.js';
import { loadTasks, saveTasks } from './storage.js';

const $ = (selector) => document.querySelector(selector);

const storage = (() => {
  try { return window.localStorage; } catch { return null; }
})();

let tasks = [];
let filter = 'all';
let editingId = null;

const EMPTY = {
  all: 'Nothing here yet. Add your first task above.',
  active: 'Nothing left to do.',
  done: 'Nothing ticked off yet.',
};

function update(next, message) {
  tasks = next;
  editingId = null;
  if (saveTasks(storage, tasks)) say(message);
  else say('This browser did not let the board save, so this change will be gone after a refresh.', 'error');
  render();
}

function say(message, kind = 'info') {
  const status = $('#status');
  status.textContent = message;
  status.dataset.kind = kind;
}

function filterFromAddress() {
  const name = location.hash.slice(1);
  return FILTERS.includes(name) ? name : 'all';
}

function render() {
  const before = document.activeElement;
  const item = before && before.closest ? before.closest('.task') : null;
  const part = before && before.dataset ? before.dataset.part : null;
  drawList();
  for (const button of document.querySelectorAll('.filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  $('#clear-done').hidden = !tasks.some((task) => task.done);
  const editBox = $('#task-list .edit-box');
  if (editBox) {
    editBox.focus();
    editBox.select();
  } else if (item && part) {
    const wanted = part === 'edit-box' ? 'edit' : part;
    const again = $(`#task-list .task[data-id="${item.dataset.id}"] [data-part="${wanted}"]`);
    (again || $('#task-text')).focus();
  }
}

function setupFilters() {
  $('.filters').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) location.hash = button.dataset.filter;
  });
  window.addEventListener('hashchange', () => {
    filter = filterFromAddress();
    render();
  });
  $('#clear-done').addEventListener('click', () => {
    const count = tasks.filter((task) => task.done).length;
    update(clearDone(tasks), `Cleared ${count} done ${count === 1 ? 'task' : 'tasks'}.`);
  });
}

// TODO 7: create each task with DOM methods and textContent (never innerHTML).
function taskItem(task) {
  const item = document.createElement('li');
  item.className = task.done ? 'task done' : 'task';
  item.dataset.id = String(task.id);

  if (task.id === editingId) {
    const input = document.createElement('input');
    input.className = 'edit-box';
    input.type = 'text';
    input.value = task.text;
    input.maxLength = MAX_LENGTH;
    input.dataset.part = 'edit-box';
    input.setAttribute('aria-label', 'Edit task');
    item.append(input);
    return item;
  }

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.id = `task-${task.id}`;
  checkbox.checked = task.done;
  checkbox.dataset.part = 'check';

  const label = document.createElement('label');
  label.htmlFor = checkbox.id;
  label.textContent = task.text;

  const actions = document.createElement('span');
  actions.className = 'task-actions';

  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'edit';
  edit.dataset.part = 'edit';
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', `Edit: ${task.text}`);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'delete';
  remove.dataset.part = 'delete';
  remove.textContent = 'Delete';
  remove.setAttribute('aria-label', `Delete: ${task.text}`);

  actions.append(edit, remove);
  item.append(checkbox, label, actions);
  return item;
}

function drawList() {
  const list = $('#task-list');
  list.replaceChildren();
  const shown = filterTasks(tasks, filter);
  for (const task of shown) list.append(taskItem(task));
  $('#count').textContent = leftText(tasks);
  $('#empty').textContent = shown.length === 0 ? EMPTY[filter] : '';
}

// TODO 8: delegated events keep working when the list is redrawn.
function setupEvents() {
  const form = $('#new-task');
  const box = $('#task-text');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const text = box.value;
      update(addTask(tasks, text), `Added: ${text.trim().replace(/\s+/g, ' ')}`);
      box.value = '';
    } catch (err) {
      say(err.message, 'error');
    }
    box.focus();
  });

  const list = $('#task-list');
  list.addEventListener('click', (event) => {
    const target = event.target;
    const item = target.closest('.task');
    if (!item) return;
    const id = Number(item.dataset.id);
    const part = target.dataset.part;
    const task = tasks.find((entry) => entry.id === id);
    if (!task) return;

    if (part === 'check') {
      update(toggleTask(tasks, id), `${task.done ? 'Marked active' : 'Completed'}: ${task.text}`);
    } else if (part === 'delete') {
      update(removeTask(tasks, id), `Deleted: ${task.text}`);
    } else if (part === 'edit') {
      editingId = id;
      render();
    }
  });

  list.addEventListener('keydown', (event) => {
    const input = event.target;
    if (!input.matches('.edit-box')) return;
    const item = input.closest('.task');
    const id = Number(item.dataset.id);
    if (event.key === 'Enter') {
      event.preventDefault();
      try {
        const updated = editTask(tasks, id, input.value);
        const text = updated.find((task) => task.id === id).text;
        update(updated, `Updated: ${text}`);
      } catch (err) {
        say(err.message, 'error');
        input.focus();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      editingId = null;
      render();
    }
  });
}

// Startup.
let shownTodo = Infinity;
function showProblem(err) {
  const box = $('#todo-note');
  const todo = /^TODO (\d+)/.exec(err.message);
  if (todo && Number(todo[1]) > shownTodo) return;
  if (todo) shownTodo = Number(todo[1]);
  box.textContent = todo
    ? `${err.message}. Write it, save, and reload the page. node check.mjs shows what it must do.`
    : `Something went wrong: ${err.message}. Press F12 and open the Console to see where.`;
  box.hidden = false;
}

function start() {
  $('#today').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!$('#new-task') || !$('#task-text') || !$('#status')) throw new Error('TODO 1: the form and #status are not in index.html yet');
  for (const selector of ['.filters', '#task-list', '#empty', '#count', '#clear-done']) {
    if (!$(selector)) throw new Error(`TODO 2: ${selector} is not in index.html yet`);
  }
  try { tasks = loadTasks(storage); } catch (err) { showProblem(err); }
  filter = filterFromAddress();
  setupFilters();
  setupEvents();
  render();
}

try { start(); } catch (err) { showProblem(err); }
window.dayBoard = { get tasks() { return tasks; } };
