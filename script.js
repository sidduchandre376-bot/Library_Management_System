'use strict';
/* Stacks – Digital Library Management System. Data is stored in the browser (localStorage). */
const KEY = 'stacks-library-v1';
const LOAN_DAYS = 14;
const $ = (s) => document.querySelector(s);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function seed() {
  const b = (title, author, category, isbn, copies) => ({ id: uid(), title, author, category, isbn, copies });
  return {
    books: [
      b('Pride and Prejudice', 'Jane Austen', 'Fiction', '9780141439518', 3),
      b('A Brief History of Time', 'Stephen Hawking', 'Science', '9780553380163', 2),
      b('Wings of Fire', 'A. P. J. Abdul Kalam', 'Biography', '9788173711466', 4),
      b('Clean Code', 'Robert C. Martin', 'Technology', '9780132350884', 2),
      b('The Discovery of India', 'Jawaharlal Nehru', 'History', '9780143031031', 1)
    ],
    members: [
      { id: uid(), name: 'Asha Rao', email: 'asha@example.com' },
      { id: uid(), name: 'Vikram Shah', email: 'vikram@example.com' }
    ],
    loans: []
  };
}
let db;
try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { toast('Could not save – storage is unavailable'); } };

/* ---------- helpers ---------- */
const activeLoans = (bookId) => db.loans.filter((l) => !l.returned && l.bookId === bookId).length;
const available = (book) => book.copies - activeLoans(book.id);
const isOverdue = (l) => !l.returned && l.due < today();
const bookOf = (id) => db.books.find((x) => x.id === id);
const memberOf = (id) => db.members.find((x) => x.id === id);
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); }
const table = (heads, rows) => rows.length
  ? `<table><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`
  : '<div class="empty">Nothing here yet.</div>';

/* ---------- views ---------- */
function renderDashboard() {
  const out = db.loans.filter((l) => !l.returned);
  const overdue = out.filter(isOverdue);
  const stats = [
    ['Titles', db.books.length], ['Copies on shelf', db.books.reduce((n, x) => n + available(x), 0)],
    ['Members', db.members.length], ['Books on loan', out.length], ['Overdue', overdue.length, overdue.length > 0]
  ];
  $('#stats').innerHTML = stats.map(([l, v, w]) => `<div class="stat${w ? ' warn' : ''}"><b>${v}</b><span>${l}</span></div>`).join('');
  const soon = out.filter((l) => l.due <= addDays(today(), 3)).sort((a, b) => a.due.localeCompare(b.due));
  $('#dueList').innerHTML = table(['Book', 'Member', 'Due', 'Status'], soon.map((l) =>
    `<tr><td>${esc(bookOf(l.bookId)?.title)}</td><td>${esc(memberOf(l.memberId)?.name)}</td><td>${l.due}</td><td>${statusBadge(l)}</td></tr>`));
}
const statusBadge = (l) => l.returned ? '<span class="badge ok">Returned</span>' : isOverdue(l) ? '<span class="badge bad">Overdue</span>' : '<span class="badge mid">On loan</span>';

function renderBooks() {
  const q = $('#bookSearch').value.toLowerCase(), cat = $('#bookCategory').value;
  const cats = [...new Set(db.books.map((b) => b.category))].sort();
  $('#bookCategory').innerHTML = '<option value="">All categories</option>' + cats.map((c) => `<option ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('');
  const list = db.books.filter((b) => (!cat || b.category === cat) && [b.title, b.author, b.isbn].join(' ').toLowerCase().includes(q));
  $('#bookList').innerHTML = table(['Title', 'Author', 'Category', 'Available', ''], list.map((b) => {
    const a = available(b);
    return `<tr><td>${esc(b.title)}<br><small>${esc(b.isbn)}</small></td><td>${esc(b.author)}</td><td>${esc(b.category)}</td>
      <td><span class="badge ${a ? 'ok' : 'bad'}">${a} of ${b.copies}</span></td>
      <td class="act"><button class="sm" data-act="editBook" data-id="${b.id}">Edit</button><button class="sm danger" data-act="delBook" data-id="${b.id}">Delete</button></td></tr>`;
  }));
}
function renderMembers() {
  const q = $('#memberSearch').value.toLowerCase();
  const list = db.members.filter((m) => (m.name + m.email).toLowerCase().includes(q));
  $('#memberList').innerHTML = table(['Name', 'Email', 'Books out', ''], list.map((m) =>
    `<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td>${db.loans.filter((l) => !l.returned && l.memberId === m.id).length}</td>
     <td class="act"><button class="sm" data-act="editMember" data-id="${m.id}">Edit</button><button class="sm danger" data-act="delMember" data-id="${m.id}">Delete</button></td></tr>`));
}
function renderLoans() {
  const f = $('#loanFilter').value;
  const list = db.loans.filter((l) => f === 'all' || (f === 'active' && !l.returned) || (f === 'returned' && l.returned) || (f === 'overdue' && isOverdue(l)))
    .sort((a, b) => b.issued.localeCompare(a.issued));
  $('#loanList').innerHTML = table(['Book', 'Member', 'Issued', 'Due', 'Status', ''], list.map((l) =>
    `<tr><td>${esc(bookOf(l.bookId)?.title)}</td><td>${esc(memberOf(l.memberId)?.name)}</td><td>${l.issued}</td><td>${l.due}</td><td>${statusBadge(l)}</td>
     <td class="act">${l.returned ? '' : `<button class="sm" data-act="return" data-id="${l.id}">Return</button>`}</td></tr>`));
}
function render() { renderDashboard(); renderBooks(); renderMembers(); renderLoans(); }

/* ---------- dialog / forms ---------- */
const dlg = $('#dialog');
let onSubmit = null;
function openForm(title, fieldsHtml, submit) {
  $('#dialogTitle').textContent = title; $('#fields').innerHTML = fieldsHtml; $('#formError').textContent = '';
  onSubmit = submit; dlg.showModal();
  dlg.querySelector('input,select')?.focus();
}
const field = (name, label, val = '', type = 'text', extra = '') =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(val)}" ${extra}></label>`;
$('#cancel').onclick = () => dlg.close();
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const err = onSubmit(data);
  if (err) { $('#formError').textContent = err; return; }
  save(); render(); dlg.close();
});

function bookForm(book) {
  openForm(book ? 'Edit book' : 'Add book',
    field('title', 'Title', book?.title, 'text', 'required') + field('author', 'Author', book?.author, 'text', 'required') +
    field('category', 'Category', book?.category, 'text', 'required') + field('isbn', 'ISBN', book?.isbn) +
    field('copies', 'Copies', book?.copies ?? 1, 'number', 'min="1" required'),
    (d) => {
      const copies = parseInt(d.copies, 10);
      if (book && copies < activeLoans(book.id)) return 'Copies cannot be fewer than the books currently on loan.';
      const rec = { title: d.title.trim(), author: d.author.trim(), category: d.category.trim(), isbn: d.isbn.trim(), copies };
      if (book) Object.assign(book, rec); else db.books.push({ id: uid(), ...rec });
      toast(book ? 'Book updated' : 'Book added');
    });
}
function memberForm(m) {
  openForm(m ? 'Edit member' : 'Add member',
    field('name', 'Full name', m?.name, 'text', 'required') + field('email', 'Email', m?.email, 'email', 'required'),
    (d) => {
      if (db.members.some((x) => x !== m && x.email.toLowerCase() === d.email.trim().toLowerCase())) return 'A member with this email already exists.';
      const rec = { name: d.name.trim(), email: d.email.trim() };
      if (m) Object.assign(m, rec); else db.members.push({ id: uid(), ...rec });
      toast(m ? 'Member updated' : 'Member added');
    });
}
function issueForm() {
  const books = db.books.filter((b) => available(b) > 0);
  if (!books.length || !db.members.length) { toast('Add a member and an available book first'); return; }
  openForm('Issue book',
    `<label>Book<select name="book">${books.map((b) => `<option value="${b.id}">${esc(b.title)} (${available(b)} left)</option>`).join('')}</select></label>
     <label>Member<select name="member">${db.members.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>
     ${field('due', 'Due date', addDays(today(), LOAN_DAYS), 'date', `min="${today()}" required`)}`,
    (d) => { db.loans.push({ id: uid(), bookId: d.book, memberId: d.member, issued: today(), due: d.due, returned: null }); toast('Book issued'); });
}

/* ---------- events ---------- */
$('#tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab'); if (!t) return;
  document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === t.dataset.view));
});
$('#addBook').onclick = () => bookForm();
$('#addMember').onclick = () => memberForm();
$('#issueBook').onclick = issueForm;
['#bookSearch', '#bookCategory'].forEach((s) => $(s).addEventListener('input', renderBooks));
$('#memberSearch').addEventListener('input', renderMembers);
$('#loanFilter').addEventListener('change', renderLoans);

document.body.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]'); if (!btn) return;
  const id = btn.dataset.id;
  switch (btn.dataset.act) {
    case 'editBook': bookForm(bookOf(id)); break;
    case 'editMember': memberForm(memberOf(id)); break;
    case 'delBook':
      if (activeLoans(id)) return toast('This book is on loan and cannot be deleted');
      if (confirm('Delete this book?')) { db.books = db.books.filter((b) => b.id !== id); db.loans = db.loans.filter((l) => l.bookId !== id); save(); render(); toast('Book deleted'); }
      break;
    case 'delMember':
      if (db.loans.some((l) => !l.returned && l.memberId === id)) return toast('This member still has books on loan');
      if (confirm('Delete this member?')) { db.members = db.members.filter((m) => m.id !== id); save(); render(); toast('Member deleted'); }
      break;
    case 'return': db.loans.find((l) => l.id === id).returned = today(); save(); render(); toast('Book returned'); break;
  }
});
render();
