import { INITIAL_TEAMS, generateFixtures } from './teams.js';
import { MatchEngine2D } from './engine.js';

let teams = JSON.parse(JSON.stringify(INITIAL_TEAMS));
let fixtures = generateFixtures(teams);
let currentWeek = 1;
let userTeamId = teams[0].id;
let standings = {};

// DOM Elemanları
const teamSelect = document.getElementById('teamSelect');
const formationSelect = document.getElementById('formationSelect');
const mentalitySelect = document.getElementById('mentalitySelect');
const squadTableBody = document.querySelector('#squadTable tbody');
const standingsTableBody = document.querySelector('#standingsTable tbody');
const fixtureList = document.getElementById('fixtureList');
const commentaryList = document.getElementById('commentaryList');

const btnNextMatch = document.getElementById('btnNextMatch');
const btnReset = document.getElementById('btnReset');
const btnPause = document.getElementById('btnPause');
const btnSpeed1x = document.getElementById('btnSpeed1x');
const btnSpeed2x = document.getElementById('btnSpeed2x');

const homeNameEl = document.getElementById('homeName');
const awayNameEl = document.getElementById('awayName');
const homeScoreEl = document.getElementById('homeScore');
const awayScoreEl = document.getElementById('awayScore');
const homeColorDot = document.getElementById('homeColorDot');
const awayColorDot = document.getElementById('awayColorDot');
const matchMinuteEl = document.getElementById('matchMinute');
const matchStatusEl = document.getElementById('matchStatus');

const canvas = document.getElementById('pitchCanvas');

const engine = new MatchEngine2D(canvas, {
  onMinuteTick: (min) => {
    matchMinuteEl.textContent = `${String(min).padStart(2, '0')}'`;
  },
  onGoal: ({ minute, teamName, scorer, homeScore, awayScore }) => {
    homeScoreEl.textContent = homeScore;
    awayScoreEl.textContent = awayScore;
    addCommentary(`${minute}' GOOOL! ${teamName} öne geçiyor! Golü atan: ${scorer}`, true);
  },
  onMatchEnd: ({ homeGoals, awayGoals }) => {
    finishWeekMatches(homeGoals, awayGoals);
  }
});

function initLeague() {
  teams = JSON.parse(JSON.stringify(INITIAL_TEAMS));
  fixtures = generateFixtures(teams);
  currentWeek = 1;
  standings = {};

  teams.forEach(t => {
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

  teamSelect.innerHTML = '';
  teams.forEach(t => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    teamSelect.appendChild(opt);
  });

  teamSelect.value = userTeamId;
  btnNextMatch.disabled = false;
  btnPause.disabled = true;
  matchMinuteEl.textContent = "00'";
  matchStatusEl.textContent = 'Maç Bekleniyor';
  commentaryList.innerHTML = '<li>Kerim Kupası yeni sezonu başladı! Kadronu ve taktiğini ayarla.</li>';

  syncUserTeamControls();
  renderSquad();
  renderStandings();
  renderFixtures();
  preparePreviewMatch();
}

function getUserTeam() {
  return teams.find(t => t.id === userTeamId);
}

function syncUserTeamControls() {
  const userTeam = getUserTeam();
  formationSelect.value = userTeam.formation;
  mentalitySelect.value = userTeam.mentality;
}

function renderSquad() {
  const userTeam = getUserTeam();
  squadTableBody.innerHTML = '';

  userTeam.players.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${p.num}</strong></td>
      <td>${p.name}</td>
      <td>${p.pos}</td>
      <td>${p.rating}</td>
      <td>%${p.stamina}</td>
    `;
    squadTableBody.appendChild(tr);
  });
}

function renderStandings() {
  const sorted = Object.values(standings).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    return b.gf - a.gf;
  });

  standingsTableBody.innerHTML = '';
  sorted.forEach((row, index) => {
    const gd = row.gf - row.ga;
    const tr = document.createElement('tr');
    if (row.id === userTeamId) {
      tr.classList.add('user-team-row');
    }
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${row.name}</td>
      <td>${row.played}</td>
      <td>${row.won}</td>
      <td>${row.drawn}</td>
      <td>${row.lost}</td>
      <td>${gd > 0 ? '+' + gd : gd}</td>
      <td><strong>${row.pts}</strong></td>
    `;
    standingsTableBody.appendChild(tr);
  });
}

function renderFixtures() {
  fixtureList.innerHTML = '';
  fixtures.forEach(f => {
    const home = teams.find(t => t.id === f.homeId);
    const away = teams.find(t => t.id === f.awayId);
    const li = document.createElement('li');

    if (f.played) li.classList.add('played');
    if (f.week === currentWeek && !f.played) li.classList.add('current-week');

    const scoreText = f.played ? `${f.homeGoals} - ${f.awayGoals}` : 'vs';
    li.innerHTML = `
      <span><strong>H${f.week}:</strong> ${home.name}</span>
      <strong>${scoreText}</strong>
      <span>${away.name}</span>
    `;
    fixtureList.appendChild(li);
  });
}

function addCommentary(text, isGoal = false) {
  const li = document.createElement('li');
  li.textContent = text;
  if (isGoal) li.classList.add('goal');
  commentaryList.prepend(li);
}

function preparePreviewMatch() {
  if (currentWeek > 5) return;
  const weekMatches = fixtures.filter(f => f.week === currentWeek);
  const featured = weekMatches.find(m => m.homeId === userTeamId || m.awayId === userTeamId) || weekMatches[0];

  const home = teams.find(t => t.id === featured.homeId);
  const away = teams.find(t => t.id === featured.awayId);

  homeNameEl.textContent = home.name;
  awayNameEl.textContent = away.name;
  homeColorDot.style.backgroundColor = home.color;
  awayColorDot.style.backgroundColor = away.color;
  homeScoreEl.textContent = '0';
  awayScoreEl.textContent = '0';

  engine.setupMatch(home, away);
}

function startWeekMatch() {
  if (currentWeek > 5) return;

  const weekMatches = fixtures.filter(f => f.week === currentWeek);
  const userMatch = weekMatches.find(m => m.homeId === userTeamId || m.awayId === userTeamId);

  btnNextMatch.disabled = true;
  btnPause.disabled = false;

  if (!userMatch) {
    // Kullanıcının takımı bu hafta BAY geçiyor, haftanın diğer maçını canlı izlet
    const showcaseMatch = weekMatches[0];
    const home = teams.find(t => t.id === showcaseMatch.homeId);
    const away = teams.find(t => t.id === showcaseMatch.awayId);

    addCommentary(`Hafta ${currentWeek}: Takımın bu hafta BAY geçiyor. Haftanın maçı canlı yayında!`);
    matchStatusEl.textContent = 'Canlı (BAY Haftası)';
    engine.setupMatch(home, away);
    engine.start();
    return;
  }

  const home = teams.find(t => t.id === userMatch.homeId);
  const away = teams.find(t => t.id === userMatch.awayId);

  addCommentary(`Hafta ${currentWeek} başladı: ${home.name} - ${away.name}`);
  matchStatusEl.textContent = 'Maç Oynanıyor';
  engine.setupMatch(home, away);
  engine.start();
}

function simulateBotMatch(home, away) {
  const homeAvg = home.players.reduce((s, p) => s + p.rating, 0) / home.players.length;
  const awayAvg = away.players.reduce((s, p) => s + p.rating, 0) / away.players.length;

  const homeGoals = Math.max(0, Math.round((Math.random() * 2.6) + (homeAvg - awayAvg) * 0.08));
  const awayGoals = Math.max(0, Math.round((Math.random() * 2.4) + (awayAvg - homeAvg) * 0.08));
  return { homeGoals, awayGoals };
}

function updateTableStats(homeId, awayId, homeGoals, awayGoals) {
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

function finishWeekMatches(liveHomeGoals, liveAwayGoals) {
  const weekMatches = fixtures.filter(f => f.week === currentWeek);
  const liveMatch = weekMatches.find(m => m.homeId === userTeamId || m.awayId === userTeamId) || weekMatches[0];

  weekMatches.forEach(m => {
    if (m === liveMatch) {
      m.homeGoals = liveHomeGoals;
      m.awayGoals = liveAwayGoals;
    } else {
      const home = teams.find(t => t.id === m.homeId);
      const away = teams.find(t => t.id === m.awayId);
      const res = simulateBotMatch(home, away);
      m.homeGoals = res.homeGoals;
      m.awayGoals = res.awayGoals;
    }
    m.played = true;
    updateTableStats(m.homeId, m.awayId, m.homeGoals, m.awayGoals);
  });

  // Kondisyon yenileme / düşüşü
  teams.forEach(t => {
    t.players.forEach(p => {
      p.stamina = Math.max(75, Math.min(100, p.stamina - 4 + Math.floor(Math.random() * 4)));
    });
  });

  matchStatusEl.textContent = 'Maç Sona Erdi';
  btnPause.disabled = true;
  addCommentary(`90' Maç bitti! Hafta ${currentWeek} tamamlandı.`);

  currentWeek++;
  renderStandings();
  renderFixtures();
  renderSquad();

  if (currentWeek <= 5) {
    btnNextMatch.disabled = false;
    setTimeout(() => {
      if (!engine.isRunning) preparePreviewMatch();
    }, 1500);
  } else {
    const champion = Object.values(standings).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga))[0];
    addCommentary(`🏆 SEZON SONU! Kerim Kupası Şampiyonu: ${champion.name}!`, true);
    matchStatusEl.textContent = `Şampiyon: ${champion.name}`;
  }
}

// Olay Dinleyicileri
teamSelect.addEventListener('change', (e) => {
  if (engine.isRunning) return;
  userTeamId = e.target.value;
  syncUserTeamControls();
  renderSquad();
  renderStandings();
  preparePreviewMatch();
});

formationSelect.addEventListener('change', (e) => {
  const userTeam = getUserTeam();
  userTeam.formation = e.target.value;
  if (!engine.isRunning) preparePreviewMatch();
});

mentalitySelect.addEventListener('change', (e) => {
  const userTeam = getUserTeam();
  userTeam.mentality = e.target.value;
});

btnNextMatch.addEventListener('click', startWeekMatch);

btnReset.addEventListener('click', () => {
  engine.stop();
  initLeague();
});

btnPause.addEventListener('click', () => {
  const paused = engine.togglePause();
  btnPause.textContent = paused ? 'Devam Et' : 'Duraklat';
});

btnSpeed1x.addEventListener('click', () => {
  engine.setSpeed(1);
  btnSpeed1x.classList.add('active');
  btnSpeed2x.classList.remove('active');
});

btnSpeed2x.addEventListener('click', () => {
  engine.setSpeed(2);
  btnSpeed2x.classList.add('active');
  btnSpeed1x.classList.remove('active');
});

// Oyunu Başlat
initLeague();
