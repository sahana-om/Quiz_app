/* ===========================================================
   GLOBAL VARIABLES
=========================================================== */
let currentSubject = "";
let currentQuiz = 0;
let answers = [];
let currentUser = "";
let timerInterval;
let totalTime = 60;
let timeLeft = 60;

/* ===========================================================
   DEFAULT + LOCAL USERS
=========================================================== */
const defaultUsers = {
  student1: { password: "1234" },
  student2: { password: "5678" },
  student3: { password: "abcd" },
  student4: { password: "pass" }
};

let users = (() => {
  try {
    const raw = localStorage.getItem("users");
    if (raw) return { ...defaultUsers, ...JSON.parse(raw) };
  } catch (e) {}
  return { ...defaultUsers };
})();

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

/* ===========================================================
   SECTION SHOW / HIDE CONTROL
=========================================================== */
function hideAllSections() {
  const ids = [
    'home-page','login-page','register-page','dashboard',
    'quiz','result','review','leaderboard','profile','about'
  ];
  ids.forEach(id => document.getElementById(id)?.classList.add('hidden'));
}

function showNavbar(){ document.querySelector('.navbar').style.display = 'flex'; }
function hideNavbar(){ document.querySelector('.navbar').style.display = 'none'; }

function showSection(id) {
  hideAllSections();
  document.getElementById(id)?.classList.remove("hidden");

  /* ---------------- HOME PAGE LOGIN/REGISTER VISIBILITY ---------------- */
  if (id === "home-page") {
    if (!currentUser) {
      hideNavbar();
      document.body.classList.add("showing-home");
      document.getElementById("home-login-btn").style.display = "";
      document.getElementById("home-register-btn").style.display = "";
    } else {
      showNavbar();
      document.body.classList.remove("showing-home");

      // hide login/register when logged in
      document.getElementById("home-login-btn").style.display = "none";
      document.getElementById("home-register-btn").style.display = "none";
    }
  } else {
    showNavbar();
    document.body.classList.remove("showing-home");
  }

  /* ---------------- NAVBAR ACTIVE HIGHLIGHT ---------------- */
  const map = {
    "home-page":"showHome",
    "dashboard":"showDashboard",
    "leaderboard":"showLeaderboard",
    "profile":"showProfile",
    "about":"showAbout",
    "login-page":"showLoginPage",
    "register-page":"showRegisterPage"
  };

  document.querySelectorAll(".nav-link").forEach(n=>n.classList.remove("active"));

  const fn = map[id];
  if (fn) {
    document.querySelectorAll(".nav-link").forEach(link => {
      if ((link.getAttribute("onclick") || "").includes(fn)) {
        link.classList.add("active");
      }
    });
  }

  /* ---------------- SHOW LOGOUT ONLY WHEN LOGGED IN ---------------- */
  document.getElementById("nav-logout").classList.toggle("hidden", !currentUser);

  /* ---------------- LOGIN/REGISTER PAGES ONLY SHOW HOME ---------------- */
  const navLinks = document.querySelectorAll(".navbar-menu .nav-link");
  if (id === "login-page" || id === "register-page") {
    showNavbar();
    navLinks.forEach(link => {
      const li = link.closest("li");
      if (link.id === "nav-home") li.style.display = "";
      else li.style.display = "none";
    });
  } else {
    navLinks.forEach(link => link.closest("li").style.display = "");
    if (!currentUser) hideNavbar();
  }

  localStorage.setItem("activeSection", id);
}

/* ===========================================================
   NAV WRAPPERS
=========================================================== */
function showHome(){ showSection("home-page"); }
function showDashboard(){
  if (!currentUser) return alert("Please login first!");
  clearInterval(timerInterval);
  document.getElementById("welcomeText").innerText = `Welcome, ${currentUser}!`;
  showSection("dashboard");
}
function showLeaderboard(){
  if (!currentUser) return alert("Please login first!");
  loadLeaderboard();
  showSection("leaderboard");
}
function showProfile(){
  if (!currentUser) return alert("Please login first!");

  document.getElementById("profileUsername").innerText = currentUser;
  document.getElementById("profileLastLogin").innerText = new Date().toLocaleString();

  const leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || {};
  let total = 0;
  for (const s in leaderboard) {
    total += leaderboard[s].filter(e => e.name === currentUser).length;
  }
  document.getElementById("profileQuizCount").innerText = total;
  showSection("profile");
}
function showAbout(){
  if (!currentUser) return alert("Please login first!");
  showSection("about");
}
function showLoginPage(){ showSection("login-page"); }
function showRegisterPage(){ showSection("register-page"); }

/* ===========================================================
   LOGIN / REGISTER
=========================================================== */
function toggleRegister() {
  document.getElementById("login-page").classList.toggle('hidden');
  document.getElementById("register-page").classList.toggle('hidden');
  document.getElementById("login-error").classList.add("hidden");
  document.getElementById("register-error").classList.add("hidden");
}

function register() {
  const u = document.getElementById("reg-username").value.trim();
  const p = document.getElementById("reg-password").value.trim();
  const c = document.getElementById("reg-confirm-password").value.trim();
  const error = document.getElementById("register-error");

  if (!u || !p || !c) return showErr(error, "All fields required.");
  if (p !== c) return showErr(error, "Passwords do not match.");
  if (p.length < 4) return showErr(error, "Password must be at least 4 characters.");
  if (users[u]) return showErr(error, "Username already exists.");

  users[u] = { password:p };
  saveUsers();
  error.classList.add("hidden");
  alert("Registration successful. Please login.");
  toggleRegister();
}

function updateAuthUI() {
  const logoutBtn = document.getElementById("nav-logout");
  if (currentUser) logoutBtn?.classList.remove("hidden");
  else logoutBtn?.classList.add("hidden");
}

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const error = document.getElementById("login-error");

  const user = users[username];

  if (user && user.password === password) {
    currentUser = username;
    localStorage.setItem('currentUser', currentUser);

    error.classList.add("hidden");

    updateAuthUI();
    showNavbar();
    showSection('dashboard');

    document.getElementById("welcomeText").innerText = `Welcome, ${username}!`;

    // hide login/register buttons on home after login
    document.getElementById("home-login-btn").style.display = "none";
    document.getElementById("home-register-btn").style.display = "none";

  } else {
    error.classList.remove("hidden");
    error.innerText = "Invalid username or password.";
  }
}

function showErr(el, msg){
  el.classList.remove("hidden");
  el.innerText = msg;
}

function logout() {
  clearInterval(timerInterval);
  currentUser = "";
  localStorage.removeItem('currentUser');
  localStorage.removeItem('activeSection');

  hideNavbar();
  showSection('home-page');

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";

  updateAuthUI();

  // show home login/register again
  document.getElementById("home-login-btn").style.display = "";
  document.getElementById("home-register-btn").style.display = "";
}

/* ===========================================================
   QUIZ + TIMER
=========================================================== */
function startQuiz(subjectName, subjectId) {

  fetch(`get_questions.php?subject_id=${subjectId}`)
    .then(res => res.json())
    .then(data => {
      if (data.status !== "success" || data.data.length === 0) {
        alert("No questions found for this subject.");
        return;
      }

      quizData = {};
      quizData[subjectName] = data.data;

      currentSubject = subjectName;
      currentQuiz = 0;
      answers = [];

      totalTime = quizData[subjectName].length * 10;
      timeLeft = totalTime;

      clearInterval(timerInterval);
      startTimer();
      showSection("quiz");
      loadQuiz();
    })
    .catch(err => alert("Error loading questions: " + err));
}


function startTimer() {
  updateTimer();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimer();
    if (timeLeft === 10) alert("Only 10 seconds left!");
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      alert("Time's up!");
      submitQuiz();
    }
  }, 1000);
}

function updateTimer() {
  const t = document.getElementById("timer");
  const mins = String(Math.floor(timeLeft/60)).padStart(2,'0');
  const secs = String(timeLeft%60).padStart(2,'0');
  t.textContent = `⏱ ${mins}:${secs}`;
  document.querySelector(".timer-bar").style.width = (timeLeft/totalTime)*100 + "%";
}

/* ===========================================================
   QUIZ QUESTIONS
=========================================================== */
function loadQuiz(){
  deselectAnswers();
  const q = quizData[currentSubject][currentQuiz];
  question.innerText = `${currentQuiz+1}. ${q.question}`;
  a_text.innerText = q.a;
  b_text.innerText = q.b;
  c_text.innerText = q.c;
  d_text.innerText = q.d;

  if (answers[currentQuiz]) document.getElementById(answers[currentQuiz]).checked = true;

  prev.style.display = currentQuiz === 0 ? "none" : "inline-block";
  next.classList.toggle("hidden", currentQuiz === quizData[currentSubject].length - 1);
  submit.classList.toggle("hidden", currentQuiz !== quizData[currentSubject].length - 1);
}

function deselectAnswers(){
  document.querySelectorAll(".answer").forEach(a=>a.checked=false);
}

function getSelected(){
  let ans;
  document.querySelectorAll(".answer").forEach(a => { if (a.checked) ans = a.id; });
  return ans;
}

function nextQuestion(){
  const sel = getSelected();
  if (sel) answers[currentQuiz] = sel;
  if (currentQuiz < quizData[currentSubject].length - 1) {
    currentQuiz++;
    loadQuiz();
  }
}

function prevQuestion(){
  const sel = getSelected();
  if (sel) answers[currentQuiz] = sel;
  if (currentQuiz > 0) {
    currentQuiz--;
    loadQuiz();
  }
}

function submitQuiz(){
  clearInterval(timerInterval);
  const sel = getSelected();
  if (sel) answers[currentQuiz] = sel;

  const qList = quizData[currentSubject];
  const score = answers.reduce((acc, a, i) => acc + (a === qList[i].correct ? 1 : 0), 0);
  const timeTaken = totalTime - timeLeft;

  saveToLeaderboard(currentSubject, score, currentUser, timeTaken);
  scoreText.innerText = `You scored ${score} out of ${qList.length}`;
  showSection("result");
}

/* ===========================================================
   REVIEW ANSWERS
=========================================================== */
function showReview(){
  const div = reviewContent;
  div.innerHTML = "";
  const qList = quizData[currentSubject];

  qList.forEach((q,i)=>{
    const userAns = answers[i];
    const correct = q.correct;

    div.innerHTML += `
      <div class="review-question">
        <strong>${i+1}. ${q.question}</strong><br>
        Your Answer: <span class="${userAns===correct?'correct':'wrong'}">${q[userAns] || 'Not answered'}</span><br>
        Correct: <span class="correct">${q[correct]}</span>
      </div>
    `;
  });

  showSection("review");
}

/* ===========================================================
   LEADERBOARD
=========================================================== */
function saveToLeaderboard(subject, score, name, timeTaken){
  let lb = JSON.parse(localStorage.getItem("leaderboard")) || {};
  if (!lb[subject]) lb[subject] = [];
  lb[subject].push({ name, score, timeTaken, date:new Date().toLocaleString() });

  lb[subject].sort((a,b)=>{
    if (b.score !== a.score) return b.score - a.score;
    return a.timeTaken - b.timeTaken;
  });

  lb[subject] = lb[subject].slice(0,5);
  localStorage.setItem("leaderboard", JSON.stringify(lb));
}

function loadLeaderboard(){
  const lb = JSON.parse(localStorage.getItem("leaderboard")) || {};
  const div = leaderboardContent;
  div.innerHTML = "";

  for (const subject in lb) {
    const arr = lb[subject];
    div.innerHTML += `
      <table class="leaderboard-table">
        <thead>
          <tr><th colspan="5">${subject.toUpperCase()}</th></tr>
          <tr><th>Rank</th><th>Name</th><th>Score</th><th>Time (s)</th><th>Date</th></tr>
        </thead>
        <tbody>
          ${arr.map((e,i)=>`
            <tr>
              <td>${i+1}</td>
              <td>${e.name}</td>
              <td>${e.score}</td>
              <td>${e.timeTaken}</td>
              <td>${e.date}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }
}

/* ===========================================================
   EXIT QUIZ
=========================================================== */
function quitQuiz(){
  if (confirm("Quit test? Progress will be lost.")) {
    clearInterval(timerInterval);
    answers = [];
    currentQuiz = 0;
    showDashboard();
  }
}

/* ===========================================================
   ON LOAD
=========================================================== */
window.addEventListener("DOMContentLoaded", () => {
  const savedUser = localStorage.getItem("currentUser");
  const savedSection = localStorage.getItem("activeSection") || "home-page";

  if (savedUser) currentUser = savedUser;

  if (!currentUser && ["dashboard","leaderboard","profile","about","quiz","review","result"]
      .includes(savedSection)) {
    showLoginPage();
  } else {
    showSection(savedSection);
  }
});
