import { INITIAL_TEAMS, generateFixtures } from "./teams.js";
import { MatchEngine } from "./engine.js";

const teamSelect = document.getElementById("teamSelect");
const playMatchBtn = document.getElementById("playMatchBtn");
const newSeasonBtn = document.getElementById("newSeasonBtn");
const formationSelect = document.getElementById("formationSelect");
const mentalitySelect = document.getElementById("mentalitySelect");

const squadBody = document.getElementById("squadBody");
const standingsBody = document.getElementById("standingsBody");
const fixtureList = document.getElementById("fixtureList");
const commentaryList = document.getElementById("commentaryList");

const homeNameEl = document.getElementById("homeName");
const awayNameEl = document.getElementById("awayName");
const homeScoreEl = document.getElementById("homeScore");
const awayScoreEl = document.getElementById("awayScore");
const homeDotEl = document.getElementById("homeDot");
const awayDotEl = document.getElementById("awayDot");
const matchMinuteEl = document.getElementById("matchMinute");
const matchStatusEl = document.getElementById("matchStatus");

const pauseBtn = document.getElementById("pauseBtn");
const speed1xBtn = document.getElementById("speed1xBtn");
const speed2xBtn = document.getElementById("speed2xBtn");
const pitchCanvas = document.getElementById("pitchCanvas");

let teams = [];
let standings = {};
let fixtures = [];
let currentWeek = 1;
let userTeamId = "anadolu";
let isPlaying = false;

const engine = new MatchEngine(
  pitchCanvas,
  (text) => {
    addCommentary(text);
    matchMinuteEl.textContent = `${String(engine.minute).padStart(2, "0")}'`;
    homeScoreEl.textContent = engine.score.home;
    awayScoreEl.textContent = engine.score.away;
  },
  (finalScore) => {
    finishWeekMatch(finalScore);
  }
);

function initSeason() {
  teams = JSON.parse(JSON.stringify(INITIAL_TEAMS));
  standings = {};
  teams.forEach((t) => {
    standings[t.id] = {
      id: t.id,
      name: t.name,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      pts: 0
    };
  });

  fixtures = generateFixtures(teams);
  currentWeek = 1;
  isPlaying = false;
  playMatchBtn.disabled = false;
  playMatchBtn.textContent = "Haftanın Maçını Oyna";
  matchMinuteEl.textContent = "00'";
  matchStatusEl.textContent = "Maç Bekleniyor";
  homeScoreEl.textContent = "0";
  awayScoreEl.textContent = "0";
  homeNameEl.textContent = "Ev Sahibi";
  awayNameEl.textContent = "Deplasman";

  populateTeamSelect();
  renderSquad();
  renderStandings();
  renderFixtures();
  engine.drawPitch();

  commentaryList.innerHTML = "";
  addCommentary('Yeni sezon başladı! Takımını seç ve "Haftanın Maçını Oyna" butonuna bas.');
}

function populateTeamSelect() {
  teamSelect.innerHTML = "";
  teams.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name;
    if (t.id === userTeamId) opt.selected = true;
    teamSelect.appendChild(opt);
  });
}

function addCommentary(text) {
  const li = document.createElement("li");
  li.textContent = text;
  commentaryList.prepend(li);
}

function renderSquad() {
  const team = teams.find((t) => t.id === userTeamId);
  if (!team) return;

  squadBody.innerHTML = "";
  team.players.forEach((p) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.number}</td>
      <td>${p.name}</td>
      <td>${p.pos}</td>
      <td>${p.rating}</td>
      <td>%${p.fitness}</td>
    `;
    squadBody.appendChild(tr);
  });
}

function renderStandings() {
  const sorted = Object.values(standings).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const avA = a.gf - a.ga;
    const avB = b.gf - b.ga;
    if (avB !== avA) return avB - avA;
    return b.gf - a.gf;
  });

  standingsBody.innerHTML = "";
  sorted.forEach((row, index) => {
    const tr = document.createElement("tr");
    if (row.id === userTeamId) tr.classList.add("user-row");
    const av = row.gf - row.ga;
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${row.name}</td>
      <td>${row.played}</td>
      <td>${row.won}</td>
      <td>${row.drawn}</td>
      <td>${row.lost}</td>
      <td>${av > 0 ? "+" + av : av}</td>
      <td><strong>${row.pts}</strong></td>
    `;
    standingsBody.appendChild(tr);
  });
}

function renderFixtures() {
  fixtureList.innerHTML = "";
  fixtures.forEach((weekObj) => {
    const div = document.createElement("div");
    div.className = "week-block";

    const byeTeam = teams.find((t) => t.id === weekObj.bye);
    let html = `<div class="week-title">${weekObj.week}. Hafta (Bay: ${byeTeam ? byeTeam.name : "-"})</div>`;

    weekObj.matches.forEach((m) => {
      const h = teams.find((t) => t.id === m.homeId);
      const a = teams.find((t) => t.id === m.awayId);
      const scoreText = m.played ? `${m.homeGoals} - ${m.awayGoals}` : "vs";
      html += `
        <div class="match-row">
          <span>${h.name}</span>
          <strong>${scoreText}</strong>
          <span>${a.name}</span>
        </div>
      `;
    });

    div.innerHTML = html;
    fixtureList.appendChild(div);
  });
}

function applyMatchResult(homeId, awayId, homeGoals, awayGoals) {
  const h = standings[homeId];
  const a = standings[awayId];

  h.played++;
  a.played++;
  h.gf += homeGoals;
  h.ga += awayGoals;
  a.gf += awayGoals;
  a.ga += homeGoals;

  if (homeGoals > awayGoals) {
    h.won++;
    h.pts += 3;
    a.lost++;
  } else if (awayGoals > homeGoals) {
    a.won++;
    a.pts += 3;
    h.lost++;
  } else {
    h.drawn++;
    a.drawn++;
    h.pts += 1;
    a.pts += 1;
  }
}

let activeUserMatch = null;

function playCurrentWeek() {
  if (isPlaying || currentWeek > fixtures.length) return;

  const weekObj = fixtures[currentWeek - 1];
  const userMatch = weekObj.matches.find(
    (m) => m.homeId === userTeamId || m.awayId === userTeamId
  );

  // Kullanıcının takımı bu hafta BAY geçiyorsa diğer maçları simüle et
  if (!userMatch) {
    weekObj.matches.forEach((m) => {
      const hg = Math.floor(Math.random() * 4);
      const ag = Math.floor(Math.random() * 4);
      m.played = true;
      m.homeGoals = hg;
      m.awayGoals = ag;
      applyMatchResult(m.homeId, m.awayId, hg, ag);
    });

    addCommentary(`${currentWeek}. Haftada takımın BAY geçti. Diğer maçlar tamamlandı.`);
    currentWeek++;
    renderStandings();
    renderFixtures();
    checkSeasonEnd();
    return;
  }

  activeUserMatch = userMatch;
  isPlaying = true;
  playMatchBtn.disabled = true;
  matchStatusEl.textContent = "Canlı Oynanıyor";

  const homeTeam = teams.find((t) => t.id === userMatch.homeId);
  const awayTeam = teams.find((t) => t.id === userMatch.awayId);

  homeNameEl.textContent = homeTeam.name;
  awayNameEl.textContent = awayTeam.name;
  homeDotEl.style.backgroundColor = homeTeam.color;
  awayDotEl.style.backgroundColor = awayTeam.color;
  homeScoreEl.textContent = "0";
  awayScoreEl.textContent = "0";

  const userTactics = {
    formation: formationSelect.value,
    mentality: mentalitySelect.value
  };

  const isUserHome = homeTeam.id === userTeamId;
  engine.start(
    homeTeam,
    awayTeam,
    isUserHome ? userTactics : null,
    !isUserHome ? userTactics : null
  );
}

function finishWeekMatch(finalScore) {
  const weekObj = fixtures[currentWeek - 1];

  if (activeUserMatch) {
    activeUserMatch.played = true;
    activeUserMatch.homeGoals = finalScore.home;
    activeUserMatch.awayGoals = finalScore.away;
    applyMatchResult(activeUserMatch.homeId, activeUserMatch.awayId, finalScore.home, finalScore.away);
  }

  // Haftanın diğer maçını otomatik simüle et
  weekObj.matches.forEach((m) => {
    if (!m.played) {
      const hg = Math.floor(Math.random() * 4);
      const ag = Math.floor(Math.random() * 4);
      m.played = true;
      m.homeGoals = hg;
      m.awayGoals = ag;
      applyMatchResult(m.homeId, m.awayId, hg, ag);
    }
  });

  isPlaying = false;
  activeUserMatch = null;
  matchStatusEl.textContent = "Maç Tamamlandı";
  currentWeek++;

  renderStandings();
  renderFixtures();
  checkSeasonEnd();
}

function checkSeasonEnd() {
  if (currentWeek > fixtures.length) {
    playMatchBtn.disabled = true;
    playMatchBtn.textContent = "Sezon Bitti";
    const champion = Object.values(standings).sort((a, b) => b.pts - a.pts)[0];
    addCommentary(`🏆 Sezon tamamlandı! Kerim Kupası Şampiyonu: ${champion.name}`);
  } else {
    playMatchBtn.disabled = false;
  }
}

teamSelect.addEventListener("change", (e) => {
  if (isPlaying) return;
  userTeamId = e.target.value;
  renderSquad();
  renderStandings();
});

playMatchBtn.addEventListener("click", playCurrentWeek);
newSeasonBtn.addEventListener("click", initSeason);

pauseBtn.addEventListener("click", () => {
  if (!isPlaying) return;
  const paused = engine.togglePause();
  pauseBtn.textContent = paused ? "Devam Et" : "Duraklat";
});

speed1xBtn.addEventListener("click", () => {
  engine.setSpeed(1);
  speed1xBtn.classList.add("active");
  speed2xBtn.classList.remove("active");
});

speed2xBtn.addEventListener("click", () => {
  engine.setSpeed(2);
  speed2xBtn.classList.add("active");
  speed1xBtn.classList.remove("active");
});

initSeason();
