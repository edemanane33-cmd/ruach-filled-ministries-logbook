// Simple admin login that checks client-side password
import { ADMIN_PASSWORD } from './admin-config.js';
const btn = document.getElementById('login-btn');
btn.addEventListener('click', ()=>{
  const p = document.getElementById('admin-pass').value || '';
  if(p === ADMIN_PASSWORD){
    window.location = 'admin.html';
  }else{
    alert('Incorrect password.');
  }
});
