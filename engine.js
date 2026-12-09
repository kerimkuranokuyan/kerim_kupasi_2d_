export class MatchEngine2D {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks;
    this.width = canvas.width;
    this.height = canvas.height;

    this.isRunning = false;
    this.isPaused = false;
    this.speedMultiplier = 1;
    this.minute = 0;
    this.tickCounter = 0;
    this.animationFrameId = null;

    this.homeTeam = null;
    this.awayTeam = null;
    this.homeScore = 0;
    this.awayScore = 0;

    this.entities = [];
    this.ball = { x: this.width / 2, y: this.height / 2, vx: 0, vy: 0, owner: null };
    this.goalCooldown = 0;
  }

  setupMatch(homeTeam, awayTeam) {
    this.homeTeam = homeTeam;
    this.awayTeam = awayTeam;
    this.homeScore = 0;
    this.awayScore = 0;
    this.minute = 0;
    this.tickCounter = 0;
    this.goalCooldown = 0;
    this.isPaused = false;

    this.entities = [];
    this.spawnTeamPlayers(homeTeam, true);
    this.spawnTeamPlayers(awayTeam, false);
    this.resetBall();
    this.draw();
  }

  getFormationCoords(formation, isHome) {
    // 6 kişilik mini saha koordinatları (1 Kaleci + 5 Saha Oyuncusu)
    const layouts = {
      '2-2-1': [
        { x: 0.06, y: 0.50 },
        { x: 0.22, y: 0.30 },
        { x: 0.22, y: 0.70 },
        { x: 0.42, y: 0.28 },
        { x: 0.42, y: 0.72 },
        { x: 0.62, y: 0.50 }
      ],
      '3-1-1': [
        { x: 0.06, y: 0.50 },
        { x: 0.20, y: 0.22 },
        { x: 0.20, y: 0.50 },
        { x: 0.20, y: 0.78 },
        { x: 0.44, y: 0.50 },
        { x: 0.64, y: 0.50 }
      ],
      '1-2-2': [
        { x: 0.06, y: 0.50 },
        { x: 0.22, y: 0.50 },
        { x: 0.42, y: 0.30 },
        { x: 0.42, y: 0.70 },
        { x: 0.62, y: 0.32 },
        { x: 0.62, y: 0.68 }
      ]
    };

    const base = layouts[formation] || layouts['2-2-1'];
    return base.map(pt => ({
      x: (isHome ? pt.x : 1 - pt.x) * this.width,
      y: pt.y * this.height
    }));
  }

  spawnTeamPlayers(team, isHome) {
    const coords = this.getFormationCoords(team.formation, isHome);
    team.players.forEach((player, idx) => {
      const pos = coords[idx] || { x: this.width / 2, y: this.height / 2 };
      this.entities.push({
        teamId: team.id,
        isHome,
        color: team.color,
        secondaryColor: team.secondaryColor,
        num: player.num,
        name: player.name,
        pos: player.pos,
        rating: player.rating,
        mentality: team.mentality,
        baseX: pos.x,
        baseY: pos.y,
        x: pos.x,
        y: pos.y,
        radius: 13
      });
    });
  }

  resetBall() {
    this.ball.x = this.width / 2;
    this.ball.y = this.height / 2;
    this.ball.vx = (Math.random() > 0.5 ? 1 : -1) * 2.5;
    this.ball.vy = (Math.random() - 0.5) * 2.5;
    this.ball.owner = null;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.loop();
  }

  stop() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  setSpeed(mult) {
    this.speedMultiplier = mult;
  }

  loop = () => {
    if (!this.isRunning) return;

    if (!this.isPaused) {
      for (let s = 0; s < this.speedMultiplier; s++) {
        this.update();
      }
      this.draw();
    }

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  update() {
    if (this.goalCooldown > 0) {
      this.goalCooldown--;
      return;
    }

    this.tickCounter++;
    // Yaklaşık 90 dakikalık hızlı simülasyon
    if (this.tickCounter % 14 === 0) {
      this.minute++;
      this.callbacks.onMinuteTick(this.minute);

      if (this.minute >= 90) {
        this.stop();
        this.callbacks.onMatchEnd({
          homeGoals: this.homeScore,
          awayGoals: this.awayScore
        });
        return;
      }
    }

    // Top fiziği
    this.ball.x += this.ball.vx;
    this.ball.y += this.ball.vy;
    this.ball.vx *= 0.985;
    this.ball.vy *= 0.985;

    // Saha sınırları (Üst ve Alt)
    if (this.ball.y < 16) {
      this.ball.y = 16;
      this.ball.vy *= -0.8;
    } else if (this.ball.y > this.height - 16) {
      this.ball.y = this.height - 16;
      this.ball.vy *= -0.8;
    }

    // Kale kontrolü (Orta 110px yükseklik)
    const goalTop = this.height / 2 - 55;
    const goalBottom = this.height / 2 + 55;

    if (this.ball.x < 14) {
      if (this.ball.y > goalTop && this.ball.y < goalBottom) {
        this.handleGoal(false);
        return;
      } else {
        this.ball.x = 14;
        this.ball.vx *= -0.8;
      }
    } else if (this.ball.x > this.width - 14) {
      if (this.ball.y > goalTop && this.ball.y < goalBottom) {
        this.handleGoal(true);
        return;
      } else {
        this.ball.x = this.width - 14;
        this.ball.vx *= -0.8;
      }
    }

    // Oyuncu yapay zekası (2D Yuvarlak Oyuncular)
    this.entities.forEach(p => {
      const distToBall = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
      const mentalityShift = p.mentality === 'attack' ? 35 : p.mentality === 'defend' ? -30 : 0;
      const dir = p.isHome ? 1 : -1;

      let targetX = p.baseX + mentalityShift * dir;
      let targetY = p.baseY;

      if (p.pos === 'KL') {
        // Kaleci sadece kale çizgisi hizasında topu takip eder
        targetX = p.baseX;
        targetY = Math.max(goalTop + 10, Math.min(goalBottom - 10, this.ball.y));
      } else if (distToBall < 150) {
        // Topa yakınsa topa koş
        targetX = this.ball.x;
        targetY = this.ball.y;
      } else {
        // Topun yönüne göre kayma
        targetX += (this.ball.x - this.width / 2) * 0.25;
        targetY += (this.ball.y - this.height / 2) * 0.2;
      }

      const dx = targetX - p.x;
      const dy = targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const speed = (p.rating / 80) * 1.65;

      if (dist > 2) {
        p.x += (dx / dist) * speed;
        p.y += (dy / dist) * speed;
      }

      // Topa vuruş / pas / şut
      if (distToBall < p.radius + 7) {
        const goalX = p.isHome ? this.width - 10 : 10;
        const goalY = this.height / 2 + (Math.random() - 0.5) * 95;
        const angle = Math.atan2(goalY - p.y, goalX - p.x) + (Math.random() - 0.5) * 0.45;
        const power = p.pos === 'FV' ? 6.2 : 5.0;

        this.ball.vx = Math.cos(angle) * power;
        this.ball.vy = Math.sin(angle) * power;
        this.ball.lastTouch = p;
      }
    });
  }

  handleGoal(isHomeGoal) {
    if (isHomeGoal) {
      this.homeScore++;
    } else {
      this.awayScore++;
    }

    const scorer = this.ball.lastTouch ? this.ball.lastTouch.name : 'Forvet';
    const teamName = isHomeGoal ? this.homeTeam.name : this.awayTeam.name;

    this.callbacks.onGoal({
      minute: this.minute,
      teamName,
      scorer,
      homeScore: this.homeScore,
      awayScore: this.awayScore
    });

    this.goalCooldown = 45;
    this.entities.forEach(p => {
      p.x = p.baseX;
      p.y = p.baseY;
    });
    this.resetBall();
  }

  draw() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Çim şeritleri
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#15803d';
    for (let i = 0; i < w; i += 80) {
      ctx.fillRect(i, 0, 40, h);
    }

    // Saha çizgileri
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;

    // Dış çerçeve
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Orta saha çizgisi ve yuvarlağı
    ctx.beginPath();
    ctx.moveTo(w / 2, 14);
    ctx.lineTo(w / 2, h - 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 48, 0, Math.PI * 2);
    ctx.stroke();

    // Ceza sahaları
    ctx.strokeRect(14, h / 2 - 90, 75, 180);
    ctx.strokeRect(w - 89, h / 2 - 90, 75, 180);

    // Kaleler
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(2, h / 2 - 55, 12, 110);
    ctx.fillRect(w - 14, h / 2 - 55, 12, 110);

    // 2D Yuvarlak Oyuncular
    this.entities.forEach(p => {
      // Gölge
      ctx.beginPath();
      ctx.arc(p.x + 2, p.y + 3, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fill();

      // Forma dairesi
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = p.secondaryColor;
      ctx.stroke();

      // Forma numarası
      ctx.fillStyle = p.secondaryColor;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.num), p.x, p.y);
    });

    // Top
    ctx.beginPath();
    ctx.arc(this.ball.x, this.ball.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();
  }
}
