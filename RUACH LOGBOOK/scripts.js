// Main scripts: handles check-in and recent updates
import { database } from './firebase-config.js';
import { ref, push, onValue, query, limitToLast } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";

const form = document.getElementById('checkin-form');
const status = document.getElementById('status');
const recentTbody = document.querySelector('#recent-table tbody');
const clearBtn = document.getElementById('clear-btn');

function isoNow(){ return new Date().toISOString(); }

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const contact = document.getElementById('contact').value.trim();
  const category = document.getElementById('category').value;
  const date = document.getElementById('date').value || new Date().toISOString().slice(0,10);

  if(!name){ status.textContent = 'Please enter a name.'; return; }
  document.getElementById('submit-btn').disabled = true;
  status.textContent = 'Saving...';

  const entry = { name, contact, category, date, time: isoNow() };
  try{
    await push(ref(database, 'attendance'), entry);
    status.textContent = '✅ Check‑in successful — God bless you!';
    form.reset();
  }catch(err){
    console.error(err);
    status.textContent = 'Failed to save. See console.';
  }finally{
    document.getElementById('submit-btn').disabled = false;
    setTimeout(()=>status.textContent='',3000);
  }
});

// Clear form fields
clearBtn.addEventListener('click', ()=>form.reset());

// Listen for recent entries (last 50)
const recentQuery = query(ref(database,'attendance'), limitToLast(50));
onValue(recentQuery, (snap)=>{
  recentTbody.innerHTML='';
  const data = snap.val() || {};
  const rows = Object.values(data).reverse(); // newest first
  rows.forEach(r=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.contact||'')}</td><td>${escapeHtml(r.category||'')}</td><td>${new Date(r.time).toLocaleString()}</td>`;
    recentTbody.appendChild(tr);
  });
});

// simple html escape
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
