const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".section-view");
const modes = document.querySelectorAll(".mode");
const modeBadge = document.getElementById("modeBadge");
const chatBox = document.getElementById("chatBox");
const input = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const voiceBtn = document.getElementById("voiceBtn");
let currentMode = "rural";

navItems.forEach(btn => {
  btn.addEventListener("click", () => {
    navItems.forEach(b => b.classList.remove("active"));
    views.forEach(v => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.section).classList.add("active");
  });
});

modes.forEach(btn => {
  btn.addEventListener("click", () => {
    modes.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    modeBadge.textContent = currentMode === "rural" ? "Rural Mode" : "Urban Mode";
    addMessage("ai", currentMode === "rural"
      ? "Rural Mode is active 🌾. I’ll prioritize simple explanations, local-language support and low-bandwidth learning."
      : "Urban Mode is active 🏙️. I’ll prioritize advanced learning, projects, hackathons and career opportunities.");
  });
});

document.querySelectorAll(".quick-actions button").forEach(btn => {
  btn.addEventListener("click", () => {
    input.value = btn.dataset.prompt;
    sendMessage();
  });
});

function addMessage(type, text) {
  const wrapper = document.createElement("div");
  wrapper.className = `message ${type}`;
  wrapper.innerHTML = type === "ai"
    ? `<div class="avatar">🤖</div><div class="bubble"><strong>PATHAI Mentor</strong><p>${escapeHtml(text)}</p></div>`
    : `<div class="bubble"><strong>You</strong><p>${escapeHtml(text)}</p></div>`;
  chatBox.appendChild(wrapper);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;

  addMessage("user", text);
  input.value = "";
  sendBtn.disabled = true;
  sendBtn.textContent = "Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        mode: currentMode,
        profile: JSON.parse(localStorage.getItem("pathaiProfile") || "{}"),
        assessment: JSON.parse(localStorage.getItem("pathaiAssessment") || "{}")
      })
    });

    if (!response.ok) throw new Error("Backend unavailable");
    const data = await response.json();
    addMessage("ai", data.reply);
  } catch (error) {
    // Keep the MVP usable even before an AI API key is configured.
    addMessage("ai", getDemoResponse(text));
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = "Send ➜";
  }
}

function getDemoResponse(text) {
  const t = text.toLowerCase();
  if (t.includes("study plan")) return "For now, let’s use a 30-minute routine: 10 min concept learning → 10 min examples → 10 min practice. The real AI backend will later personalize this plan.";
  if (t.includes("practice") || t.includes("question")) return "Practice question: If a class has 20 students and 5 are absent, what percentage of the class is absent?";
  if (t.includes("fraction")) return "A fraction shows a part of a whole. For example, 3/4 means 3 equal parts out of 4.";
  if (t.includes("photosynthesis")) return "Photosynthesis is how green plants make food using sunlight, water and carbon dioxide, while releasing oxygen.";
  return "I’m ready to help you learn step by step. The real AI mentor will be connected through the backend.";
}

input.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

sendBtn.addEventListener("click", sendMessage);

voiceBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    addMessage("ai", "Voice input is not supported in this browser.");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = currentMode === "rural" ? "hi-IN" : "en-IN";
  recognition.start();
  recognition.onresult = e => {
    input.value = e.results[0][0].transcript;
    sendMessage();
  };
});


const profileForm = document.getElementById("profileForm");
const finishAssessment = document.getElementById("finishAssessment");
const quiz = document.getElementById("quiz");
const assessmentScore = document.getElementById("assessmentScore");
const assessmentResult = document.getElementById("assessmentResult");

const questions = [
  {topic:"Mathematics",q:"What is 25% of 80?",options:["10","20","25","40"],answer:"20"},
  {topic:"Mathematics",q:"Which fraction is equal to 1/2?",options:["2/3","3/6","4/5","5/8"],answer:"3/6"},
  {topic:"Science",q:"Which gas do green plants mainly use during photosynthesis?",options:["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],answer:"Carbon dioxide"},
  {topic:"English",q:"Choose the correct sentence.",options:["She go to school.","She goes to school.","She going school.","She gone to school."],answer:"She goes to school."},
  {topic:"Problem Solving",q:"A bus has 30 seats. 24 are occupied. How many seats are empty?",options:["4","5","6","8"],answer:"6"}
];

if (quiz) {
  quiz.innerHTML = questions.map((item,i)=>`
    <div class="quiz-card"><h4>${i+1}. ${escapeHtml(item.q)}</h4>
    ${item.options.map(o=>`<label class="option"><input type="radio" name="q${i}" value="${escapeHtml(o)}">${escapeHtml(o)}</label>`).join("")}
    </div>`).join("");
}

if (profileForm) profileForm.addEventListener("submit", e => {
  e.preventDefault();
  const profile = {
    name: document.getElementById("studentName").value.trim(),
    classLevel: document.getElementById("studentClass").value,
    language: document.getElementById("language").value,
    goal: document.getElementById("goal").value
  };
  localStorage.setItem("pathaiProfile", JSON.stringify(profile));
  addMessage("ai", `Great to meet you, ${profile.name}! 👋 Your profile is ready. Let's discover your strengths.`);
  document.querySelector('[data-section="assessment"]').click();
});

if (finishAssessment) finishAssessment.addEventListener("click", () => {
  let score=0; const weak=[];
  questions.forEach((item,i)=>{
    const chosen=document.querySelector(`input[name="q${i}"]:checked`);
    if(chosen && chosen.value===item.answer) score++; else weak.push(item.topic);
  });
  const uniqueWeak=[...new Set(weak)];
  assessmentScore.textContent=`${score} / 5`;
  const name=(JSON.parse(localStorage.getItem("pathaiProfile")||"{}").name)||"Student";
  assessmentResult.innerHTML=`<b>${escapeHtml(name)}, your PATHAI snapshot is ready.</b><br>
  Score: <b>${score}/5</b><br>
  ${uniqueWeak.length ? `Focus first on: <b>${uniqueWeak.join(", ")}</b>.` : "Excellent! You answered everything correctly."}
  <br><br><b>Suggested journey:</b> Discover → Learn → Practice → Build → Future Ready.`;
  assessmentResult.classList.remove("hidden");
  localStorage.setItem("pathaiAssessment",JSON.stringify({score,weak:uniqueWeak}));
});

const saved=JSON.parse(localStorage.getItem("pathaiProfile")||"null");
if(saved && document.getElementById("studentName")){
  document.getElementById("studentName").value=saved.name||"";
  document.getElementById("studentClass").value=saved.classLevel||"";
  document.getElementById("language").value=saved.language||"English";
  document.getElementById("goal").value=saved.goal||"School studies";
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[char]));
}
