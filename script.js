/* ========= TODO SECTION ========= */

const input = document.getElementById("taskInput");
const priority = document.getElementById("priority");
const dateInput = document.getElementById("dateInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("taskList");
const progress = document.getElementById("progress");
const progressText = document.getElementById("progressText");
const filterBtns = document.querySelectorAll(".filters button");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask() {
  if (!input.value.trim()) return;

  tasks.push({
    id: Date.now(),
    text: input.value,
    priority: priority.value,
    date: dateInput.value,
    completed: false
  });

  input.value = "";
  render();
}

function render() {
  list.innerHTML = "";

  let filtered = tasks.filter(t => {
    if (currentFilter === "pending") return !t.completed;
    if (currentFilter === "completed") return t.completed;
    return true;
  });

  filtered.forEach(task => {
    const li = document.createElement("li");
    li.classList.add(task.priority);

    li.innerHTML = `
      <span class="${task.completed ? 'completed' : ''}">
        ${task.text} ${task.date ? "📅 "+task.date : ""}
      </span>
      <div>
        <button onclick="toggle(${task.id})">✔</button>
        <button onclick="removeTask(${task.id})">❌</button>
      </div>
    `;
    list.appendChild(li);
  });

  updateProgress();
  save();
}

function toggle(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  render();
  updateStreak();
}

function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  render();
}

function updateProgress() {
  const done = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const percent = total ? (done/total)*100 : 0;

  progress.style.width = percent+"%";
  progressText.textContent = `${done}/${total} tasks done`;
}

filterBtns.forEach(btn=>{
  btn.onclick=()=>{
    filterBtns.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter=btn.dataset.filter;
    render();
  }
});

addBtn.onclick = addTask;


/* ========= STREAK ========= */

const streakEl = document.getElementById("streakCount");

let streakData = JSON.parse(localStorage.getItem("streak")) || {
  count:0,
  lastDate:null
};

function updateStreak(){
  const today = new Date().toDateString();

  const allDone = tasks.length && tasks.every(t=>t.completed);

  if(allDone && streakData.lastDate !== today){
    streakData.count++;
    streakData.lastDate = today;
    localStorage.setItem("streak",JSON.stringify(streakData));
  }

  streakEl.textContent = streakData.count;
}

updateStreak();


/* ========= POMODORO ========= */

const timerEl = document.getElementById("timer");
const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const resetBtn = document.getElementById("resetTimer");
const sessionsEl = document.getElementById("sessions");

let time = 25*60;
let interval = null;
let isBreak = false;
let sessions = 0;

function updateTimer(){
  const m = Math.floor(time/60).toString().padStart(2,"0");
  const s = (time%60).toString().padStart(2,"0");
  timerEl.textContent = `${m}:${s}`;
}

startBtn.onclick = ()=>{
  if(interval) return;

  interval = setInterval(()=>{
    time--;
    updateTimer();

    if(time<=0){
      clearInterval(interval);
      interval=null;

      if(!isBreak){
        sessions++;
        sessionsEl.textContent=sessions;
        time=5*60;
        isBreak=true;
        alert("Break time ☕");
      }else{
        time=25*60;
        isBreak=false;
        alert("Back to study 📚");
      }
      updateTimer();
    }
  },1000);
};

pauseBtn.onclick=()=>{
  clearInterval(interval);
  interval=null;
};

resetBtn.onclick=()=>{
  clearInterval(interval);
  interval=null;
  time=25*60;
  isBreak=false;
  updateTimer();
};

updateTimer();
render();






