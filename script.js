
// ToDoの追加・完了・削除・並び替え
// 保存先は、このブラウザ内のlocalStorageです。

const STORAGE_KEY = 'class-todo-items-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const priorityInput = document.getElementById('todo-priority');
const dateInput = document.getElementById('todo-date');
const sortSelect = document.getElementById('sort-select');

const list = document.getElementById('todo-list');
const emptyMessage = document.getElementById('empty-message');

// 重要度の順番
const priorityOrder = {
  high: 0,
  medium: 1,
  normal: 2
};

// 重要度の表示名
const priorityNames = {
  high: '超重要',
  medium: '重要',
  normal: '普通'
};

// 保存されたToDoを読み込む
let todos = loadTodos();

render();

// ToDoを追加する
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  const newTodo = {
    id: crypto.randomUUID(),
    text: text,
    completed: false,
    priority: priorityInput.value,
    dueDate: dateInput.value
  };

  todos.push(newTodo);

  // 入力欄を初期状態に戻す
  input.value = '';
  priorityInput.value = 'normal';
  dateInput.value = '';

  saveAndRender();

  input.focus();
});

// 並び替え方法を変更する
sortSelect.addEventListener('change', () => {
  render();
});

// 保存されたToDoを読み込む
function loadTodos() {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || '[]'
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    // 以前のToDoデータにも対応する
    return stored.map(todo => ({
      ...todo,
      priority: priorityOrder[todo.priority] !== undefined
        ? todo.priority
        : 'normal',
      dueDate: typeof todo.dueDate === 'string'
        ? todo.dueDate
        : ''
    }));

  } catch {
    return [];
  }
}

// 保存して画面を更新する
function saveAndRender() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );

  render();
}

// 並び替えを行う
function sortTodos(items) {
  const sorted = [...items];

  if (sortSelect.value === 'priority') {

    // 重要度順：赤 → 黄 → 緑
    sorted.sort((a, b) => {
      return priorityOrder[a.priority] -
        priorityOrder[b.priority];
    });

  } else {

    // 期限が早い順
    sorted.sort((a, b) => {

      // 期限がないものは最後にする
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return a.dueDate.localeCompare(b.dueDate);
    });

  }

  return sorted;
}

// ToDo一覧を画面に表示する
function render() {

  list.replaceChildren();

  // 並び替えたToDoを取得する
  const sortedTodos = sortTodos(todos);

  for (const todo of sortedTodos) {

    const item = document.createElement('li');

    item.className =
      'todo-item priority-' + todo.priority;

    if (todo.completed) {
      item.classList.add('completed');
    }

    // 完了チェックボックス
    const check = document.createElement('input');

    check.type = 'checkbox';
    check.checked = Boolean(todo.completed);

    check.setAttribute(
      'aria-label',
      todo.text + 'を完了にする'
    );

    check.addEventListener('change', () => {

      todo.completed = check.checked;

      saveAndRender();

    });

    // ToDoの内容をまとめる
    const content = document.createElement('div');

    content.className = 'todo-content';

    // ToDoの文字
    const text = document.createElement('span');

    text.className = 'todo-text';
    text.textContent = todo.text;

    // 重要度と期限の表示
    const details = document.createElement('div');

    details.className = 'todo-details';

    // 重要度ラベル
    const priorityLabel = document.createElement('span');

    priorityLabel.className =
      'priority-label ' + todo.priority;

    priorityLabel.textContent =
      priorityNames[todo.priority];

    details.append(priorityLabel);

    // 期限の表示
    const dateLabel = document.createElement('span');

    dateLabel.textContent = todo.dueDate
      ? '期限：' + todo.dueDate.replaceAll('-', '/')
      : '期限：未設定';

    details.append(dateLabel);

    content.append(text, details);

    // 削除ボタン
    const deleteButton = document.createElement('button');

    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';

    deleteButton.setAttribute(
      'aria-label',
      todo.text + 'を削除'
    );

    deleteButton.addEventListener('click', () => {

      todos = todos.filter(
        item => item.id !== todo.id
      );

      saveAndRender();

    });

    // 各要素をまとめる
    item.append(check, content, deleteButton);

    list.append(item);

  }

  // ToDoがない場合の表示
  emptyMessage.hidden = todos.length > 0;

}
