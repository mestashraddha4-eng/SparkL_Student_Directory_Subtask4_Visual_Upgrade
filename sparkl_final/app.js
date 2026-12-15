/* SparkL Student Directory — standalone simulated-data prototype. */
'use strict';

const app = document.getElementById('app');
const sessionArea = document.getElementById('session-area');
let students = [];
let signedIn = sessionStorage.getItem('sparklDemoSignedIn') === 'true';

async function loadStudents() {
  try {
    const response = await fetch('data/students.json');
    if (!response.ok) throw new Error('Could not load sample records.');
    const data = await response.json();
    if (!Array.isArray(data.students)) throw new Error('Sample records have an invalid format.');
    students = data.students;
    renderRoute();
  } catch (error) {
    app.innerHTML = `<section class="empty"><h2>Records could not be loaded</h2><p>${escapeHtml(error.message)} If you opened this file directly, start the local server using the README instructions.</p></section>`;
  }
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function route() { return location.hash || '#/'; }
function renderSession() {
  sessionArea.innerHTML = signedIn ? '<span class="status">Signed in: demo staff</span> <button class="button secondary" id="signout">Sign out</button>' : '';
  const signout = document.getElementById('signout');
  if (signout) signout.addEventListener('click', () => { signedIn = false; sessionStorage.removeItem('sparklDemoSignedIn'); location.hash = '#/'; renderRoute(); });
}
function renderRoute() {
  renderSession();
  if (!signedIn) { renderSignIn(); return; }
  const match = route().match(/^#\/student\/([^/]+)$/);
  if (match) renderProfile(decodeURIComponent(match[1])); else renderDirectory();
}
function renderSignIn() {
  app.innerHTML = `<section class="signin"><p class="pill">DEMO ACCESS</p><h1>Student directory</h1><h2>Sign in required</h2><p>Student records are visible to authorised SparkL staff only.<br>Demo only: no real login or password is used. Choose the simulated staff role.</p><button class="button" id="demo-signin">Sign in as demo staff member</button></section>`;
  document.getElementById('demo-signin').addEventListener('click', () => { signedIn = true; sessionStorage.setItem('sparklDemoSignedIn','true'); location.hash = '#/'; renderRoute(); });
}
function renderDirectory() {
  app.innerHTML = `<h1>Student directory</h1><p class="subtitle">Find a simulated learner by name or UID, or narrow the list by centre.</p>
    <section class="centre-overview" aria-label="Centre overview">
      <div class="overview-heading"><div><h2>Centres</h2><p>Choose a centre to view its learners.</p></div><span class="overview-total" id="overview-total"></span></div>
      <div class="centre-cards" id="centre-cards"></div>
    </section>
    <section class="panel toolbar" aria-label="Directory search and filters">
      <div class="field"><label for="search">Search name or UID</label><input id="search" type="search" placeholder="e.g. Student A or SPK-SIM-001" autocomplete="off"></div>
      <div class="field"><label for="centre">Centre</label><select id="centre"><option value="">All centres</option></select></div>
      <button class="button secondary" id="clear">Clear filters</button>
    </section>
    <p class="filter-status" id="filter-status" aria-live="polite"></p>
    <p class="count" id="count" aria-live="polite"></p><div id="results"></div>`;
  const centreSelect = document.getElementById('centre');
  const centreGroups = [...new Map(students.map(s => [s.centre_id, {id:s.centre_id,name:s.centre_name}])).values()]
    .sort((a,b)=>a.name.localeCompare(b.name));
  centreGroups.forEach(({id,name}) => {
    const option=document.createElement('option'); option.value=id; option.textContent=name; centreSelect.appendChild(option);
  });
  renderCentreCards(centreGroups);
  document.getElementById('search').addEventListener('input', updateResults);
  centreSelect.addEventListener('change', () => { syncCentreCards(); updateResults(); });
  document.getElementById('clear').addEventListener('click', () => {
    document.getElementById('search').value=''; centreSelect.value=''; syncCentreCards(); updateResults();
  });
  updateResults();
}
function renderCentreCards(centres) {
  const cards = document.getElementById('centre-cards');
  document.getElementById('overview-total').textContent = `${students.length} learners total`;
  cards.innerHTML = `<button class="centre-card active" type="button" data-centre=""><span class="centre-card-name">All centres</span><strong>${students.length}</strong><small>View all learners</small></button>` +
    centres.map(c => {
      const count=students.filter(s=>s.centre_id===c.id).length;
      return `<button class="centre-card" type="button" data-centre="${escapeHtml(c.id)}"><span class="centre-card-name">${escapeHtml(c.name)}</span><strong>${count}</strong><small>${count===1?'learner':'learners'}</small></button>`;
    }).join('');
  cards.querySelectorAll('[data-centre]').forEach(button=>button.addEventListener('click',()=>{
    document.getElementById('centre').value=button.dataset.centre;
    syncCentreCards();
    updateResults();
  }));
}
function syncCentreCards() {
  const selected=document.getElementById('centre').value;
  document.querySelectorAll('.centre-card').forEach(card=>{
    const active=card.dataset.centre===selected;
    card.classList.toggle('active',active);
    card.setAttribute('aria-pressed',String(active));
  });
}
function updateResults() {
  const query = document.getElementById('search').value.trim().toLocaleLowerCase();
  const centre = document.getElementById('centre').value;
  const filtered = students.filter(s => (!query || s.student_name.toLocaleLowerCase().includes(query) || s.student_uid.toLocaleLowerCase().includes(query)) && (!centre || s.centre_id === centre)).sort((a,b)=>a.student_uid.localeCompare(b.student_uid));
  document.getElementById('count').textContent = `${filtered.length} of ${students.length} students`;
  const selectedName = centre ? (students.find(s=>s.centre_id===centre)?.centre_name || centre) : 'All centres';
  const activeParts = [];
  if (centre) activeParts.push(selectedName);
  if (query) activeParts.push(`Search: “${document.getElementById('search').value.trim()}”`);
  document.getElementById('filter-status').textContent = activeParts.length ? `Active filters: ${activeParts.join(' · ')}` : 'Showing learners from all centres';
  const results = document.getElementById('results');
  if (!filtered.length) { results.innerHTML = `<section class="empty"><h3>No matching students found</h3><p>Try another name or UID, or choose “All centres”.</p></section>`; return; }
  results.innerHTML = `<div class="table-wrap"><table><thead><tr><th>UID</th><th>Name</th><th>Centre</th><th>Latest year</th></tr></thead><tbody>${filtered.map(s=>`<tr><td class="uid">${escapeHtml(s.student_uid)}</td><td><button class="name-link" data-uid="${escapeHtml(s.student_uid)}">${escapeHtml(s.student_name)}</button></td><td>${escapeHtml(s.centre_name)}</td><td>${escapeHtml(latestYear(s))}</td></tr>`).join('')}</tbody></table></div>`;
  results.querySelectorAll('[data-uid]').forEach(button=>button.addEventListener('click',()=>{location.hash=`#/student/${encodeURIComponent(button.dataset.uid)}`;}));
}
function latestYear(student) { return student.academic_records.map(r=>r.academic_year).sort().at(-1) || 'NOT ENTERED'; }
function renderProfile(uid) {
  const student = students.find(s=>s.student_uid===uid);
  if (!student) { app.innerHTML='<a class="back" href="#/">← Back to directory</a><section class="empty"><h2>Student record not found</h2><p>This UID does not match a record in the simulated directory.</p></section>'; return; }
  const years = [...student.academic_records].sort((a,b)=>b.academic_year.localeCompare(a.academic_year));
  app.innerHTML = `<div class="profile-page"><a class="back" href="#/" aria-label="Back to student directory">← Back to directory</a><div class="profile-head"><div><p class="pill">SIMULATED LEARNER PROFILE</p><h1>${escapeHtml(student.student_name)}</h1><p class="status profile-uid">${escapeHtml(student.student_uid)}</p></div><button class="button secondary" onclick="location.hash='#/'">Back to results</button></div>
    <section class="meta-grid"><div class="meta"><span>Centre</span><strong>${escapeHtml(student.centre_name)}</strong><small class="status meta-id">${escapeHtml(student.centre_id)}</small></div><div class="meta"><span>School grade</span><strong>${escapeHtml(student.school_grade || 'NOT ENTERED')}</strong></div><div class="meta"><span>Academic records</span><strong>${years.length} year(s)</strong></div></section>
    <div class="year-section-heading"><div><p class="eyebrow">LEARNING HISTORY</p><h2>Academic record by year</h2></div><span class="year-count">${years.length} ${years.length === 1 ? 'year' : 'years'} available</span></div><div class="profile-years">${years.map(renderYear).join('')}</div></div>`;
  document.getElementById('back-results').addEventListener('click', () => { location.hash = '#/'; });
}
function renderYear(record) {
  const attendance = record.attendance_record?.display || 'NOT ENTERED';
  return `<section class="year-card" aria-label="Academic record ${escapeHtml(record.academic_year)}"><div class="year-top"><div><p class="eyebrow">ACADEMIC PERIOD</p><h3>${escapeHtml(record.academic_year)}</h3></div><span class="pill">SIMULATED RECORD</span></div><p class="year-detail">Attendance: ${escapeHtml(attendance)}</p>
    <div class="table-wrap"><table class="skill-table"><thead><tr><th>Subject</th><th>Starting</th><th>Periodic</th><th>Ending</th></tr></thead><tbody>${record.subjects.map(subject=>`<tr><td><strong>${escapeHtml(subject.subject)}</strong></td>${['Starting','Periodic','Ending'].map(period=>{const assessment=subject.assessments.find(a=>a.assessment_period===period);const value=assessment?.skill_grade_output || assessment?.recorded_learning_level;return `<td>${value ? escapeHtml(value) : '<span class="not-entered">Not entered</span>'}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="year-detail">Assessment outputs are shown only when entered by an educator. No grades or progress values are generated by this prototype.</p></section>`;
}
window.addEventListener('hashchange', renderRoute);
loadStudents();
