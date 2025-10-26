/* script.js - HealthSecure Portal
   Handles animated navigation, validation, backend calls (with fallback to localStorage),
   and rendering of step progress and summary.
*/

/* ---------- Helpers ---------- */
function qs(sel, ctx){ return (ctx || document).querySelector(sel); }
function qsa(sel, ctx){ return Array.from((ctx || document).querySelectorAll(sel)); }

/* animated navigation: add exit animation then navigate */
function animateNavigate(url){
  const page = document.querySelector('.page');
  if(!page){ window.location = url; return; }
  page.classList.add('exit');
  setTimeout(()=> { window.location = url; }, 320);
}

/* validation & UI helpers */
function showFieldError(input, message){
  if(!input) return;
  let err = input.nextElementSibling;
  if(!err || !err.classList || !err.classList.contains('field-error')){
    err = document.createElement('div');
    err.className = 'field-error small';
    input.parentNode.insertBefore(err, input.nextSibling);
  }
  err.textContent = message;
  input.classList.add('invalid');
}
function clearFieldError(input){
  if(!input) return;
  let err = input.nextElementSibling;
  if(err && err.classList && err.classList.contains('field-error')) err.textContent = '';
  input.classList.remove('invalid');
}
function validateEmail(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function validatePassword(p){ return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(p); }
function validateCardNumber(n){ const cleaned = n.replace(/\s+/g,''); return /^\d{13,19}$/.test(cleaned); }
function validateAge(a){ const v = parseInt(a,10); return !isNaN(v) && v>=18 && v<=120; }

/* backend helper (throws on failure) */
const API_BASE = "http://localhost:5000/api";
async function postJSON(path, body){
  const url = API_BASE + path;
  const res = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(body)
  });
  if(!res.ok){
    const text = await res.text().catch(()=>res.statusText);
    throw new Error(text || res.statusText);
  }
  return await res.json();
}

/* localStorage helpers (fallback) */
function saveUser(obj){ localStorage.setItem('healthsecure_user', JSON.stringify(obj)); }
function loadUser(){ try { return JSON.parse(localStorage.getItem('healthsecure_user') || "null"); } catch(e){ return null; } }

/* progress rendering */
function renderProgress(){
  const steps = document.querySelectorAll('.step');
  if(steps.length === 0) return;
  const names = ['register.html','login.html','plans.html','apply.html','payment.html','success.html'];
  const current = location.pathname.split('/').pop();
  const idx = names.indexOf(current);
  steps.forEach((s,i) => { if(i <= idx) s.classList.add('active'); else s.classList.remove('active'); });
}

/* attach animated attribute to links (delegated) */
document.addEventListener('click', function(e){
  const a = e.target.closest('a[data-animated="true"]');
  if(a && a.href){
    e.preventDefault();
    animateNavigate(a.getAttribute('href'));
  }
});

/* page-specific logic */
(function(){
  renderProgress();
  document.addEventListener('DOMContentLoaded', ()=> {
    const page = document.querySelector('.page');
    if(page) page.classList.add('enter');
  });

  const pageName = location.pathname.split('/').pop();

  /* REGISTER */
  if(pageName === "register.html"){
    const form = qs('#registerForm');
    if(form){
      form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const nameEl = qs('#reg_name'), emailEl = qs('#reg_email'), passEl = qs('#reg_password');
        [nameEl,emailEl,passEl].forEach(clearFieldError);
        const name = nameEl.value.trim(), email = emailEl.value.trim(), pass = passEl.value;

        let ok = true;
        if(!name){ showFieldError(nameEl, 'Please enter your full name'); ok=false; }
        if(!validateEmail(email)){ showFieldError(emailEl, 'Enter a valid email address'); ok=false; }
        if(!validatePassword(pass)){ showFieldError(passEl, 'Password must be at least 8 characters and include a number'); ok=false; }
        if(!ok) return;

        try{
          await postJSON('/register', {name,email,pass});
          animateNavigate('login.html');
        }catch(err){
          console.warn('Backend register failed — fallback to localStorage', err);
          saveUser({name,email,pass});
          animateNavigate('login.html');
        }
      });
    }
  }

  /* LOGIN */
  if(pageName === "login.html"){
    const form = qs('#loginForm');
    if(form){
      form.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const emailEl = qs('#login_email'), passEl = qs('#login_password');
        [emailEl,passEl].forEach(clearFieldError);
        const email = emailEl.value.trim(), pass = passEl.value;
        let ok = true;
        if(!validateEmail(email)){ showFieldError(emailEl, 'Enter a valid email'); ok=false; }
        if(!pass){ showFieldError(passEl, 'Enter your password'); ok=false; }
        if(!ok) return;

        try{
          const res = await postJSON('/login', {email,pass});
          if(res && res.success){
            localStorage.setItem('healthsecure_session', res.userId || email);
            animateNavigate('plans.html');
          } else {
            alert('Login failed: ' + (res && res.message ? res.message : 'Invalid credentials'));
          }
        }catch(err){
          console.warn('Backend login failed — fallback to local check', err);
          const u = loadUser();
          if(u && u.email === email && u.pass === pass){
            animateNavigate('plans.html');
          } else {
            alert('Invalid email or password');
          }
        }
      });
    }
  }

  /* PLANS */
  if(pageName === "plans.html"){
    const cards = qsa('.plan');
    cards.forEach(card => {
      card.addEventListener('click', ()=> {
        cards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        localStorage.setItem('healthsecure_plan', card.getAttribute('data-plan') || card.textContent.trim());
      });
    });
    const chooseBtn = qs('a[href="apply.html"]');
    if(chooseBtn){
      chooseBtn.addEventListener('click', (e)=>{
        if(!localStorage.getItem('healthsecure_plan')){ e.preventDefault(); alert('Please select a plan to continue.'); }
      });
    }
  }

  /* APPLY */
  if(pageName === "apply.html"){
    const form = qs('#applyForm');
    if(form){
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const ageEl = qs('#age'), condEl = qs('#condition');
        clearFieldError(ageEl);
        if(!validateAge(ageEl.value.trim())){ showFieldError(ageEl, 'Enter a valid age (18–120)'); return; }
        const info = {age: ageEl.value.trim(), condition: condEl.value.trim(), ts: Date.now()};
        postJSON('/apply', {application: info}).then(()=> {
          animateNavigate('payment.html');
        }).catch(()=> {
          localStorage.setItem('healthsecure_app', JSON.stringify(info));
          animateNavigate('payment.html');
        });
      });
    }
  }

  /* PAYMENT */
  if(pageName === "payment.html"){
    const form = qs('#payForm');
    if(form){
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const cardEl = qs('#card'), nameEl = qs('#card_name');
        clearFieldError(cardEl); clearFieldError(nameEl);
        let ok = true;
        if(!validateCardNumber(cardEl.value.trim())){ showFieldError(cardEl, 'Card number must be 13–19 digits'); ok=false; }
        if(!nameEl.value.trim()){ showFieldError(nameEl, 'Name on card required'); ok=false; }
        if(!ok) return;
        const btn = qs('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Processing...';
        postJSON('/payment', {card: cardEl.value.trim(), name: nameEl.value.trim()}).then(()=> {
          btn.disabled = false; btn.textContent = 'Pay & Finish';
          animateNavigate('success.html');
        }).catch(()=> {
          setTimeout(()=> { btn.disabled = false; btn.textContent = 'Pay & Finish'; animateNavigate('success.html'); }, 900);
        });
      });
    }
  }

  /* SUCCESS */
  if(pageName === "success.html"){
    const summary = qs('#summary');
    try{
      const user = loadUser();
      const plan = localStorage.getItem('healthsecure_plan') || '—';
      const app = JSON.parse(localStorage.getItem('healthsecure_app') || "null");
      if(summary){
        summary.innerHTML = `
          <p class="small">Thank you <strong>${user?user.name:'Guest'}</strong> — your application is complete.</p>
          <p class="small">Plan: <strong>${plan}</strong></p>
          <p class="small">Application Info: <strong>${app?('Age: '+app.age):'—'}</strong></p>
        `;
      }
      // clear app data after showing
      setTimeout(()=> { localStorage.removeItem('healthsecure_app'); localStorage.removeItem('healthsecure_plan'); }, 2000);
    }catch(e){ console.warn(e); }
  }

})(); // end IIFE
