// Admin dashboard: live view, search, filter, export
import { database } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const tableBody = document.querySelector('#attendance-table tbody');
const refreshBtn = document.getElementById('refresh-btn');
const exportBtn = document.getElementById('export-btn');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');

let latestData = [];

function loadAll(){
  onValue(ref(database, 'attendance'), snap=>{
    const data = snap.val() || {};
    latestData = Object.values(data || {});
    renderTable(latestData);
  });
}

function renderTable(data){
  const q = searchInput.value.trim().toLowerCase();
  const f = filterSelect.value;
  tableBody.innerHTML='';
  const filtered = data.filter(item=>{
    if(f && item.category !== f) return false;
    if(q && !(item.name.toLowerCase().includes(q) || (item.contact||'').toLowerCase().includes(q))) return false;
    return true;
  });
  filtered.sort((a,b)=> new Date(b.time) - new Date(a.time));
  filtered.forEach((item, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${idx+1}</td><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.contact||'')}</td><td>${escapeHtml(item.category||'')}</td><td>${escapeHtml(item.date||'')}</td><td>${new Date(item.time).toLocaleString()}</td>`;
    tableBody.appendChild(tr);
  });
}

refreshBtn.addEventListener('click', ()=> renderTable(latestData));
searchInput.addEventListener('input', ()=> renderTable(latestData));
filterSelect.addEventListener('change', ()=> renderTable(latestData));

exportBtn.addEventListener('click', ()=>{
  const rows = [['Name','Contact','Category','Date','Time']];
  tableBody.querySelectorAll('tr').forEach(tr=>{
    const cols = [...tr.querySelectorAll('td')].slice(1); // skip index
    rows.push(cols.map(td=>td.textContent.trim()));
  });
  const csv = rows.map(r=>r.map(c=>`"${String(c).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'attendance_' + new Date().toISOString().slice(0,10) + '.csv';
  a.click();
  URL.revokeObjectURL(url);
});

// initial load and auto-refresh every 5s
loadAll();
setInterval(()=>loadAll(),5000);

function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
