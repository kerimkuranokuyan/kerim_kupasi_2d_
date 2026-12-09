export class MatchEngine {
  constructor(canvas, onEvent, onFinish) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onEvent = onEvent;
    this.onFinish = onFinish;

    this.speed = 1;
    this.paused = false;
    this.animId = null;
    this.minute = 0;
    this.tick = 0;
    this.score = { home: 0, away: 0 };
    this.players = [];
    this.ball = { x: canvas.width / 2, y: canvas.height / 2, vx: 0, vy: 0 };
  }

  getFormationCoords(formation, isHome) {
    const layouts = {
      "2-2-1": [
        { x: 0.06, y: 0.50, role: "GK" },
        { x: 0.24, y: 0.28, role: "DEF" },
        { x: 0.24, y: 0.72, role: "DEF" },
        { x: 0.45, y: 0.30, role: "MID" },
        { x: 0.45, y: 0.70, role: "MID" },
        { x: 0.68, y: 0.50, role: "FWD" }
      ],
      "3-1-1": [
        { x: 0.06, y: 0.50, role: "GK" },
        { x: 0.22, y: 0.20, role: "DEF" },
        { x: 0.20, y: 0.50, role: "DEF" },
        { x: 0.22, y: 0.80, role: "DEF" },
        { x: 0.44, y: 0.50, role: "MID" },
        { x: 0.66, y: 0.50, role: "FWD" }
      ],
      "1-2-2": [
        { x: 0.06, y: 0.50, role: "GK" },
        { x: 0.24, y: 0.50, role: "DEF" },
        { x: 0.48, y: 0.25, role: "MID" },
        { x: 0.48, y: 0.75, role: "MID" },
        { x: 0.70, y: 0.32, role: "FWD" },
        { x: 0.70, y: 0.68, role: "FWD" }
      ]
    };

    const base = layouts[formation] || layouts["2-2-1"];
    return base.map((p) => ({
      x: (isHome ? p.x : 1 - p.x) * this.canvas.width,
      y: p.y * this.canvas.height,
      role: p.role
    }));
  }

  calculateTacticalBonus(teamTactics, oppTactics) {
    let bonus = 1.0;

    if (teamTactics.formation === "1-2-2" && oppTactics.formation === "2-2-1") bonus += 0.14;
    if (teamTactics.formation === "3-1-1" && oppTactics.formation === "1-2-2") bonus += 0.14;
    if (teamTactics.formation === "2-2-1" && oppTactics.formation === "3-1-1") bonus += 0.12;

    if (teamTactics.mentality === "Hücum") bonus += 0.06;
    if (teamTactics.mentality === "Savunma") bonus += 0.04;

    return bonus;
  }

  start(homeTeam, awayTeam, homeTactics = null, awayTactics = null) {
    cancelAnimationFrame(this.animId);
    this.homeTeam = homeTeam;
    this.awayTeam = awayTeam;
    this.minute = 0;
    this.tick = 0;
    this.score = { home: 0, away: 0 };
    this.paused = false;

    const formations = ["2-2-1", "3-1-1", "1-2-2"];
    const mentalities = ["Dengeli", "Hücum", "Savunma"];

    this.homeTactics = homeTactics || {
      formation: formations[Math.floor(Math.random() * formations.length)],
      mentality: mentalities[Math.floor(Math.random() * mentalities.length)]
    };

    this.awayTactics = awayTactics || {
      formation: formations[Math.floor(Math.random() * formations.length)],
      mentality: mentalities[Math.floor(Math.random() * mentalities.length)]
    };

    this.homeBonus = this.calculateTacticalBonus(this.homeTactics, this.awayTactics);
    this.awayBonus = this.calculateTacticalBonus(this.awayTactics, this.homeTactics);

    this.setupPlayers();
    this.resetBall(Math.random() < 0.5 ? "home" : "away");

    this.onEvent?.(
      `Maç başladı! ${homeTeam.name} [${this.homeTactics.formation} - ${this.homeTactics.mentality}] vs ${awayTeam.name} [${this.awayTactics.formation} - ${this.awayTactics.mentality}]`
    );
    this.loop();
  }

  setupPlayers() {
    const hCoords = this.getFormationCoords(this.homeTactics.formation, true);
    const aCoords = this.getFormationCoords(this.awayTactics.formation, false);

    this.players = [];

    this.homeTeam.players.slice(0, 6).forEach((p, i) => {
      this.players.push({
        ...p,
        side: "home",
        color: this.homeTeam.color || "#dc2626",
        homeX: hCoords[i].x,
        homeY: hCoords[i].y,
        x: hCoords[i].x,
        y: hCoords[i].y,
        role: hCoords[i].role,
        cooldown: 0
      });
    });

    this.awayTeam.players.slice(0, 6).forEach((p, i) => {
      this.players.push({
        ...p,
        side: "away",
        color: this.awayTeam.color || "#1d4ed8",
        homeX: aCoords[i].x,
        homeY: aCoords[i].y,
        x: aCoords[i].x,
        y: aCoords[i].y,
        role: aCoords[i].role,
        cooldown: 0
      });
    });
  }

  resetBall(kickoffSide) {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const dir = kickoffSide === "home" ? 1 : -1;
    const randomAngle = (Math.random() - 0.5) * 1.4;
    const speed = 2.8 + Math.random() * 1.4;

    this.ball = {
      x: w / 2,
      y: h / 2,
      vx: Math.cos(randomAngle) * speed * dir,
      vy: Math.sin(randomAngle) * speed,
      lastTouch: kickoffSide
    };

    this.players.forEach((p) => {
      p.x = p.homeX + (Math.random() - 0.5) * 16;
      p.y = p.homeY + (Math.random() - 0.5) * 16;
      p.cooldown = 14;
    });
  }

  setSpeed(newSpeed) {
    this.speed = newSpeed;
  }

  togglePause() {
    this.paused = !this.paused;
    return this.paused;
  }

  update() {
    const w = this.canvas.width;
    const h = this.canvas.height;

    this.tick += this.speed;
    const newMinute = Math.min(90, Math.floor(this.tick / 26));
    if (newMinute > this.minute) {
      this.minute = newMinute;
      if (this.minute === 45) this.onEvent?.("45' İlk yarı sona erdi.");
      if (this.minute >= 90) {
        this.onEvent?.(
          `90' Maç bitti! Sonuç: ${this.homeTeam.name} ${this.score.home} - ${this.score.away} ${this.awayTeam.name}`
        );
        cancelAnimationFrame(this.animId);
        this.onFinish?.(this.score);
        return;
      }
    }

    this.ball.x += this.ball.vx * this.speed;
    this.ball.y += this.ball.vy * this.speed;
    this.ball.vx *= 0.992;
    this.ball.vy *= 0.992;

    if (Math.hypot(this.ball.vx, this.ball.vy) < 0.75) {
      this.ball.vx += (Math.random() - 0.5) * 2.0;
      this.ball.vy += (Math.random() - 0.5) * 2.0;
    }

    if (this.ball.y < 14) {
      this.ball.y = 14;
      this.ball.vy = Math.abs(this.ball.vy) * 0.85;
    } else if (this.ball.y > h - 14) {
      this.ball.y = h - 14;
      this.ball.vy = -Math.abs(this.ball.vy) * 0.85;
    }

    const goalTop = h * 0.34;
    const goalBottom = h * 0.66;

    if (this.ball.x <= 10) {
      if (this.ball.y >= goalTop && this.ball.y <= goalBottom) {
        this.score.away++;
        this.onEvent?.(
          `GOL! ${this.minute}' ${this.awayTeam.name} golü buldu! (${this.score.home}-${this.score.away})`
        );
        this.resetBall("home");
        return;
      } else {
        this.ball.x = 12;
        this.ball.vx = Math.abs(this.ball.vx) * 0.8;
      }
    }

    if (this.ball.x >= w - 10) {
      if (this.ball.y >= goalTop && this.ball.y <= goalBottom) {
        this.score.home++;
        this.onEvent?.(
          `GOL! ${this.minute}' ${this.homeTeam.name} ağları havalandırdı! (${this.score.home}-${this.score.away})`
        );
        this.resetBall("away");
        return;
      } else {
        this.ball.x = w - 12;
        this.ball.vx = -Math.abs(this.ball.vx) * 0.8;
      }
    }

    this.players.forEach((p) => {
      if (p.cooldown > 0) p.cooldown--;

      const isHome = p.side === "home";
      const tactics = isHome ? this.homeTactics : this.awayTactics;
      const bonus = isHome ? this.homeBonus : this.awayBonus;

      let shiftX = 0;
      if (tactics.mentality === "Hücum") shiftX = isHome ? 40 : -40;
      if (tactics.mentality === "Savunma") shiftX = isHome ? -30 : 30;

      let targetX = p.homeX + shiftX;
      let targetY = p.homeY;

      if (p.role === "GK") {
        targetX = p.homeX;
        targetY = Math.max(goalTop + 8, Math.min(goalBottom - 8, this.ball.y));
      } else {
        const distToBall = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
        const pressRadius = tactics.mentality === "Hücum" ? 210 : tactics.mentality === "Savunma" ? 135 : 170;

        if (distToBall < pressRadius) {
          targetX = this.ball.x;
          targetY = this.ball.y;
        } else {
          targetX += (this.ball.x - w / 2) * 0.22;
          targetY += (this.ball.y - h / 2) * 0.18;
        }
      }

      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const moveSpeed = (p.role === "GK" ? 2.4 : 1.75) * bonus * this.speed;

      if (dist > 2) {
        p.x += (dx / dist) * Math.min(moveSpeed, dist);
        p.y += (dy / dist) * Math.min(moveSpeed, dist);
      }

      const ballDist = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
      if (ballDist < 16 && p.cooldown === 0) {
        p.cooldown = 18;
        this.ball.lastTouch = p.side;

        if (p.role === "GK") {
          const clearDir = isHome ? 1 : -1;
          const clearAngle = (Math.random() - 0.5) * 1.1;
          const clearPower = 4.5 + Math.random() * 1.8;
          this.ball.vx = Math.cos(clearAngle) * clearPower * clearDir;
          this.ball.vy = Math.sin(clearAngle) * clearPower;
          if (Math.random() < 0.35) {
            this.onEvent?.(`${this.minute}' Kaleci ${p.name} kritik bir kurtarış yaptı!`);
          }
          return;
        }

        const enemyGoalX = isHome ? w - 10 : 10;
        const distToGoal = Math.abs(enemyGoalX - p.x);
        const shootRange = tactics.mentality === "Hücum" ? w * 0.46 : w * 0.36;

        if (distToGoal < shootRange && Math.random() < 0.65) {
          const targetGoalY = goalTop + Math.random() * (goalBottom - goalTop);
          const accuracyError = Math.max(8, 48 - (p.rating || 75) * 0.35 * bonus);
          const finalY = targetGoalY + (Math.random() - 0.5) * accuracyError;

          const angle = Math.atan2(finalY - p.y, enemyGoalX - p.x);
          const shotPower = (5.4 + Math.random() * 2.0) * bonus;

          this.ball.vx = Math.cos(angle) * shotPower;
          this.ball.vy = Math.sin(angle) * shotPower;

          if (Math.random() < 0.25) {
            this.onEvent?.(`${this.minute}' ${p.name} kaleye sert bir şut gönderdi!`);
          }
        } else {
          const teammates = this.players.filter(
            (t) => t.side === p.side && t !== p && (isHome ? t.x > p.x - 20 : t.x < p.x + 20)
          );

          if (teammates.length > 0 && Math.random() < 0.72) {
            const mate = teammates[Math.floor(Math.random() * teammates.length)];
            const passAngle = Math.atan2(mate.y - p.y, mate.x - p.x) + (Math.random() - 0.5) * 0.25;
            const passPower = 4.0 + Math.random() * 1.5;
            this.ball.vx = Math.cos(passAngle) * passPower;
            this.ball.vy = Math.sin(passAngle) * passPower;
          } else {
            const dribbleDir = isHome ? 1 : -1;
            const dribbleAngle = (Math.random() - 0.5) * 0.9;
            this.ball.vx = Math.cos(dribbleAngle) * 3.4 * dribbleDir;
            this.ball.vy = Math.sin(dribbleAngle) * 3.4;
          }
        }
      }
    });
  }

  drawPitch() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = "#166534";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#15803d";
    for (let i = 0; i < w; i += 60) {
      ctx.fillRect(i, 0, 30, h);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.beginPath();
    ctx.moveTo(w / 2, 10);
    ctx.lineTo(w / 2, h - 10);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 42, 0, Math.PI * 2);
    ctx.stroke();

    const goalTop = h * 0.34;
    const goalH = h * 0.32;
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(2, goalTop, 8, goalH);
    ctx.fillRect(w - 10, goalTop, 8, goalH);
  }

  draw() {
    this.drawPitch();
    const ctx = this.ctx;

    this.players.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.number || "", p.x, p.y);
    });

    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#facc15";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#000000";
    ctx.stroke();
  }

  loop() {
    if (!this.paused) {
      this.update();
      this.draw();
    }
    this.animId = requestAnimationFrame(() => this.loop());
  }
}
