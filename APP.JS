const $ = id => document.getElementById(id);

let students = [];
let assignments = [];
let grades = [];

function load() {
  students = JSON.parse(localStorage.getItem('students') || '[]');
  assignments = JSON.parse(localStorage.getItem('assignments') || '[]');
  grades = JSON.parse(localStorage.getItem('grades') || '[]');
}
function save() {
  localStorage.setItem('students', JSON.stringify(students));
  localStorage.setItem('assignments', JSON.stringify(assignments));
  localStorage.setItem('grades', JSON.stringify(grades));
}
function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
}

function renderStudents() {
  const ul = $('studentsList'); ul.innerHTML = '';
  students.forEach(s => {
    const li = document.createElement('li');
    li.textContent = s.name;
    const del = document.createElement('small');
    del.textContent = ' delete'; del.className = 'action';
    del.onclick = () => { students = students.filter(x => x.id !== s.id); grades = grades.filter(g => g.studentId !== s.id); save(); renderAll(); };
    li.appendChild(del); ul.appendChild(li);
  });

  const sel = $('studentSelect'); sel.innerHTML = '';
  const ph = document.createElement('option'); ph.value=''; ph.textContent='-- select student --'; sel.appendChild(ph);
  students.forEach(s => { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; sel.appendChild(o); });
}

function renderAssignments() {
  const ul = $('assignmentsList'); ul.innerHTML = '';
  assignments.forEach(a => {
    const li = document.createElement('li');
    li.textContent = `${a.title} (due ${a.due || '—'})`;
    const del = document.createElement('small');
    del.textContent = ' delete'; del.className = 'action';
    del.onclick = () => { assignments = assignments.filter(x => x.id !== a.id); grades = grades.filter(g => g.assignmentId !== a.id); save(); renderAll(); };
    li.appendChild(del); ul.appendChild(li);
  });

  const sel = $('assignmentSelect'); sel.innerHTML = '';
  const ph = document.createElement('option'); ph.value=''; ph.textContent='-- select assignment --'; sel.appendChild(ph);
  assignments.forEach(a => { const o = document.createElement('option'); o.value = a.id; o.textContent = a.title; sel.appendChild(o); });
}

function renderGrades() {
  const tbody = $('gradesTable').querySelector('tbody'); tbody.innerHTML = '';
  grades.forEach(g => {
    const tr = document.createElement('tr');
    const student = students.find(s => s.id === g.studentId) || {name:'Unknown'};
    const assignment = assignments.find(a => a.id === g.assignmentId) || {title:'Unknown'};
    tr.innerHTML = `<td>${student.name}</td><td>${assignment.title}</td><td>${g.score}</td><td></td>`;
    const delBtn = document.createElement('button'); delBtn.textContent='Delete';
    delBtn.onclick = () => { grades = grades.filter(x => x.id !== g.id); save(); renderAll(); };
    tr.lastElementChild.appendChild(delBtn);
    tbody.appendChild(tr);
  });

  const summaryP = $('summary');
  if (grades.length === 0) summaryP.textContent = 'No grades recorded.';
  else {
    const avg = (grades.reduce((s,g) => s + Number(g.score),0) / grades.length).toFixed(2);
    summaryP.textContent = `Average score: ${avg}`;
  }
}

function renderAll() { renderStudents(); renderAssignments(); renderGrades(); }

document.addEventListener('DOMContentLoaded', () => {
  $('addStudentBtn').addEventListener('click', () => {
    const name = $('studentName').value.trim();
    if (!name) return alert('Enter a student name');
    students.push({ id: uid('s_'), name });
    $('studentName').value = '';
    save(); renderAll();
  });

  $('addAssignmentBtn').addEventListener('click', () => {
    const title = $('assignmentTitle').value.trim();
    const due = $('assignmentDue').value || '';
    if (!title) return alert('Enter an assignment title');
    assignments.push({ id: uid('a_'), title, due });
    $('assignmentTitle').value = ''; $('assignmentDue').value = '';
    save(); renderAll();
  });

  $('addGradeBtn').addEventListener('click', () => {
    const studentId = $('studentSelect').value;
    const assignmentId = $('assignmentSelect').value;
    const score = $('scoreInput').value;
    if (!studentId || !assignmentId || score === '') return alert('Choose student, assignment and enter score');
    const parsed = Number(score);
    if (Number.isNaN(parsed) || parsed < 0) return alert('Enter a valid non-negative score');
    const existing = grades.find(g => g.studentId === studentId && g.assignmentId === assignmentId);
    if (existing) existing.score = parsed;
    else grades.push({ id: uid('g_'), studentId, assignmentId, score: parsed });
    $('scoreInput').value = '';
    save(); renderAll();
  });

  load(); renderAll();
});