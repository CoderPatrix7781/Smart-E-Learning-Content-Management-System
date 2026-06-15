// =============================================
// EduPro - Frontend Script (Backend Connected)
// =============================================

const API_URL = 'http://localhost:5000/api';

// --- DATA (fallback agar API na chale) ---
const tutorials = [
  { title: "Python Intro", url: "https://www.youtube.com/embed/_uQrJ0TkZlc" },
  { title: "JS Event Loop", url: "https://www.youtube.com/embed/8aGhZQkoFbQ" },
  { title: "React Basics", url: "https://www.youtube.com/embed/SqcY0GlETPk" }
];

const notes = [
  { title: 'Python Cheat Sheet', date: 'Jan 10, 2026' },
  { title: 'DSA Roadmap', date: 'Jan 12, 2026' },
  { title: 'System Design', date: 'Jan 15, 2026' }
];

const problems = [
  { title: "Two Sum", desc: "Find indices of two numbers that add up to target.", code: "// JS Code\nfunction twoSum() {}" },
  { title: "Reverse String", desc: "Reverse the input string.", code: "// JS Code\nfunction reverse() {}" },
  { title: "Palindrome", desc: "Check if number is palindrome.", code: "// JS Code\nfunction isPal() {}" }
];

let pendingCourse = null;

// --- TOKEN HELPERS ---
function getToken() {
  return localStorage.getItem('edupro_token');
}

function getUser() {
  const u = localStorage.getItem('edupro_user');
  return u ? JSON.parse(u) : null;
}

function isLoggedIn() {
  return !!getToken();
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
  renderStaticContent();
  fetchAndRenderCourses();
  renderMyCourses();
  updateNavForAuth();

  setTimeout(() => {
    document.getElementById('offer-modal').style.display = 'flex';
  }, 3000);
});

function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0, 0);
}

function closeOffer() {
  document.getElementById('offer-modal').style.display = 'none';
}

function updateNavForAuth() {
  const user = getUser();
  if (user) {
    document.querySelector('.nav-buttons').innerHTML = `
      <span style="color:var(--primary); font-weight:500;">Hi, ${user.name.split(' ')[0]}</span>
      <button onclick="logout()" class="btn btn-outline">Logout</button>
    `;
  }
}

function logout() {
  localStorage.removeItem('edupro_token');
  localStorage.removeItem('edupro_user');
  location.reload();
}

// --- FETCH COURSES FROM BACKEND ---
async function fetchAndRenderCourses() {
  try {
    const res = await fetch(`${API_URL}/courses`);
    const courses = await res.json();
    renderCourseCards(courses);
  } catch (err) {
    console.error('Could not fetch courses from API, using fallback');
    // Fallback static data
    const fallback = [
      { _id: '1', title: 'Python Bootcamp', price: 99, img: 'https://img.icons8.com/color/96/python.png' },
      { _id: '2', title: 'JavaScript Mastery', price: 89, img: 'https://img.icons8.com/color/96/javascript.png' },
      { _id: '3', title: 'React Native Pro', price: 120, img: 'https://img.icons8.com/color/96/react-native.png' },
      { _id: '4', title: 'Data Science', price: 150, img: 'https://img.icons8.com/color/96/data-configuration.png' },
      { _id: '5', title: 'Cyber Security', price: 110, img: 'https://img.icons8.com/color/96/hacker.png' },
      { _id: '6', title: 'Flutter Dev', price: 95, img: 'https://img.icons8.com/color/96/flutter.png' }
    ];
    renderCourseCards(fallback);
  }
}

function renderCourseCards(courses) {
  const courseHtml = courses.map(c => `
    <div class="card">
      <img src="${c.img}" alt="${c.title}">
      <h3>${c.title}</h3>
      <div class="price-tag">
        <span class="original-price">$${(c.price * 1.5).toFixed(0)}</span>
        <span class="discount-price">$${c.price}</span>
      </div>
      <button class="btn btn-primary" onclick="goToPayment('${c._id}', '${c.title}', ${c.price}, '${c.img}')">Buy Now</button>
    </div>
  `).join('');

  const cGrid = document.getElementById('courses-grid');
  const fGrid = document.getElementById('featured-grid');
  if (cGrid) cGrid.innerHTML = courseHtml;
  if (fGrid) fGrid.innerHTML = courseHtml;
}

// --- STATIC CONTENT (tutorials, notes, challenges, quiz) ---
function renderStaticContent() {
  // Tutorials
  document.getElementById('tutorials-grid').innerHTML = tutorials.map(t => `
    <div class="card" style="padding:0; overflow:hidden;">
      <iframe width="100%" height="200" src="${t.url}" frameborder="0"></iframe>
      <div style="padding:10px;"><h4>${t.title}</h4></div>
    </div>
  `).join('');

  // Notes
  document.getElementById('notes-list').innerHTML = notes.map(n => `
    <div class="card">
      <h3><i class="ri-file-text-fill"></i> ${n.title}</h3>
      <p>${n.date}</p>
      <button class="btn btn-primary" onclick="alert('Downloading...')">Download</button>
    </div>
  `).join('');

  // Challenges
  document.getElementById('problem-list').innerHTML = problems.map((p, i) => `
    <div class="prob-item" onclick="loadProb(${i})">${p.title}</div>
  `).join('');

  // Quiz
  document.getElementById('quiz-area').innerHTML = `
    <h3>1. What is CSS used for?</h3>
    <div style="margin-top:10px;">
      <div class="prob-item" onclick="alert('Wrong!')">Structure</div>
      <div class="prob-item" onclick="alert('Correct! ✅')">Styling</div>
    </div>
  `;
}

// --- REGISTER ---
async function registerUser() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;

  if (!name || !email || !password) {
    return alert('Please fill all fields');
  }

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });

    const data = await res.json();

    if (!res.ok) {
      return alert(data.message || 'Registration failed');
    }

    alert('Registration Successful! Please Login.');
    showSection('login');
  } catch (err) {
    alert('Server not reachable. Please start the backend server.');
  }
}

// --- LOGIN ---
async function loginUser() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    return alert('Please enter email and password');
  }

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      return alert(data.message || 'Login failed');
    }

    // Token aur user save karo
    localStorage.setItem('edupro_token', data.token);
    localStorage.setItem('edupro_user', JSON.stringify(data.user));

    alert(`Welcome back, ${data.user.name}!`);
    updateNavForAuth();
    renderMyCourses();
    showSection('home');
  } catch (err) {
    alert('Server not reachable. Please start the backend server.');
  }
}

// --- PAYMENT ---
function switchPayMethod(method, btn) {
  document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.pay-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('pay-' + method).classList.add('active');
}

function goToPayment(courseId, title, price, img) {
  if (!isLoggedIn()) {
    alert('Please login first to purchase a course!');
    return showSection('login');
  }
  pendingCourse = { courseId, title, img, date: new Date().toLocaleDateString() };
  document.getElementById('pay-total-display').innerText = "$" + price;
  showSection('payment');
}

async function processPayment() {
  const btn = document.querySelector('.pay-tab.active button');
  const originalText = btn.innerText;
  btn.innerText = "Processing...";
  btn.disabled = true;

  // 2 second payment simulation
  setTimeout(async () => {
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/courses/enroll/${pendingCourse.courseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: pendingCourse.title, img: pendingCourse.img })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || 'Enrollment failed');
      } else {
        // Update local user data
        const user = getUser();
        user.enrolledCourses = data.enrolledCourses;
        localStorage.setItem('edupro_user', JSON.stringify(user));

        alert("Payment Successful! Course Added to My Learning.");
        renderMyCourses();
        showSection('home');
      }
    } catch (err) {
      // Fallback: localStorage mein save karo agar backend na chale
      let myCourses = JSON.parse(localStorage.getItem('myCourses')) || [];
      myCourses.push(pendingCourse);
      localStorage.setItem('myCourses', JSON.stringify(myCourses));
      alert("Payment Successful! (Offline mode)");
      renderMyCourses();
      showSection('home');
    }

    btn.innerText = originalText;
    btn.disabled = false;
  }, 2000);
}

// --- MY ENROLLED COURSES ---
function renderMyCourses() {
  let myCourses = [];

  // Backend se enrolled courses try karo
  const user = getUser();
  if (user && user.enrolledCourses && user.enrolledCourses.length > 0) {
    myCourses = user.enrolledCourses;
  } else {
    // Fallback localStorage
    myCourses = JSON.parse(localStorage.getItem('myCourses')) || [];
  }

  const container = document.getElementById('my-learning-container');
  if (myCourses.length > 0) {
    container.style.display = 'block';
    document.getElementById('my-courses-grid').innerHTML = myCourses.map(c => `
      <div class="card" style="border:2px solid var(--success);">
        <div style="position:absolute; top:10px; right:10px; color:var(--success); font-weight:bold;">
          <i class="ri-checkbox-circle-fill"></i> Enrolled
        </div>
        <img src="${c.img}" alt="${c.title}">
        <h3>${c.title}</h3>
        <button class="btn btn-primary" onclick="alert('Launching Course Player...')">Start Learning</button>
      </div>
    `).join('');
  }
}

// --- CHALLENGES & OTHERS ---
function loadProb(i) {
  document.getElementById('prob-desc').innerHTML = `<h3>${problems[i].title}</h3><p>${problems[i].desc}</p>`;
  document.getElementById('code-input').value = problems[i].code;
}

function runCode() {
  document.getElementById('console-output').innerText = "Running... ✅ Success!";
}

// --- CHAT ---
function toggleChat() {
  const box = document.getElementById('chat-box');
  box.style.display = box.style.display === 'flex' ? 'none' : 'flex';
}

function sendMsg() {
  const inp = document.getElementById('chat-input');
  if (!inp.value) return;
  document.getElementById('chat-body').innerHTML += `<div class="msg user">${inp.value}</div>`;
  inp.value = '';
  setTimeout(() => {
    document.getElementById('chat-body').innerHTML += `<div class="msg bot">Our support team will contact you soon.</div>`;
  }, 1000);
}