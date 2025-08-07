const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const teamSelect = document.getElementById("teamSelect");
const leaderboardDiv = document.getElementById("leaderboard");
const speedSelect = document.getElementById("speedSelect");

const gridSize = 20;
let car = [{ x: 200, y: 200 }];
let direction = { x: gridSize, y: 0 };
let score = 0;
let teamColor = "#f1c40f";
let gameInterval;
let oilSpots = [];
let trophies = [];

const teamColors = {
  ferrari: "#e74c3c",
  mercedes: "#bdc3c7",
  redbull: "#34495e",
  mclaren: "#e67e22",
  astonmartin: "#27ae60"
};

function drawRect(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, gridSize, gridSize);
}

function drawGame() {
  drawTrackBackground();

  // Draw car trail
  car.forEach((segment, index) => {
    if (index === 0) {
      // Draw F1 car for the head
      ctx.save();
      ctx.translate(segment.x + gridSize / 2, segment.y + gridSize / 2);

      // Car body
      ctx.fillStyle = teamColor;
      ctx.fillRect(-gridSize / 2 + 2, -gridSize / 4, gridSize - 4, gridSize / 2);

      // Front and rear wings
      ctx.fillStyle = "#222";
      ctx.fillRect(-gridSize / 2, -gridSize / 4 - 4, gridSize, 4); // front wing
      ctx.fillRect(-gridSize / 2, gridSize / 4, gridSize, 4); // rear wing

      // Cockpit
      ctx.fillStyle = "#fff";
      ctx.fillRect(-4, -gridSize / 8, 8, gridSize / 4);

      // Wheels
      ctx.fillStyle = "#111";
      ctx.fillRect(-gridSize / 2, -gridSize / 4, 4, gridSize / 2); // left wheels
      ctx.fillRect(gridSize / 2 - 4, -gridSize / 4, 4, gridSize / 2); // right wheels

      ctx.restore();
    } else {
      drawRect(segment.x, segment.y, "#3498db"); // Blue trail
    }
  });

  // Move car
  const head = { x: car[0].x + direction.x, y: car[0].y + direction.y };
  car.unshift(head);

  // Check if collected any trophy
  let collected = false;
  let collectedIndex = trophies.findIndex(trophy => head.x === trophy.x && head.y === trophy.y);
  if (collectedIndex !== -1) {
    score++;
    // Respawn the collected trophy at a new random position
    trophies[collectedIndex] = {
      x: Math.floor(Math.random() * canvas.width / gridSize) * gridSize,
      y: Math.floor(Math.random() * canvas.height / gridSize) * gridSize
    };
    collected = true;
  }

  if (!collected) {
    car.pop();
  }

  // Check collisions
  if (
    head.x < 0 || head.x >= canvas.width ||
    head.y < 0 || head.y >= canvas.height ||
    car.slice(1).some(seg => seg.x === head.x && seg.y === head.y) ||
    oilSpots.some(oil => oil.x === head.x && oil.y === head.y)
  ) {
    clearInterval(gameInterval);
    updateLeaderboard(score);
    alert("Crash! Final Score: " + score);
    showLeaderboard();
    resetGame();
  }

  // Draw oil spots
  oilSpots.forEach(oil => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(oil.x + gridSize / 2, oil.y + gridSize / 2, gridSize / 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#000";
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
  });

  // Draw trophies
  trophies.forEach(trophy => drawTrophy(trophy.x, trophy.y));

  // Draw live score
  ctx.font = "24px Arial";
  ctx.fillStyle = "#fff";
  ctx.fillText("Score: " + score, 20, 40);
}

function startGame() {
  placeOilSpots(5);
  placeTrophies(3);
  teamColor = teamColors[teamSelect.value];
  document.getElementById("menu").style.display = "none";
  canvas.style.display = "block";
  showLeaderboard();
  const speed = Number(speedSelect.value); // Get selected speed
  gameInterval = setInterval(drawGame, speed);
}

function resetGame() {
  car = [{ x: 200, y: 200 }];
  direction = { x: gridSize, y: 0 };
  score = 0;
  placeOilSpots(5);
  placeTrophies(3); // Reset trophies too
  canvas.style.display = "none";
  document.getElementById("menu").style.display = "block";
  clearInterval(gameInterval); // Stop the game loop if not already stopped
}

document.addEventListener("keydown", e => {
  if ((e.key === "ArrowUp" || e.key === "w" || e.key === "W") && direction.y === 0) direction = { x: 0, y: -gridSize };
  if ((e.key === "ArrowDown" || e.key === "s" || e.key === "S") && direction.y === 0) direction = { x: 0, y: gridSize };
  if ((e.key === "ArrowLeft" || e.key === "a" || e.key === "A") && direction.x === 0) direction = { x: -gridSize, y: 0 };
  if ((e.key === "ArrowRight" || e.key === "d" || e.key === "D") && direction.x === 0) direction = { x: gridSize, y: 0 };
});

function updateLeaderboard(score) {
  let leaderboard = JSON.parse(localStorage.getItem("f1Leaderboard")) || [];
  leaderboard.push(score);
  leaderboard.sort((a, b) => b - a);
  leaderboard = leaderboard.slice(0, 5);
  localStorage.setItem("f1Leaderboard", JSON.stringify(leaderboard));
}

function showLeaderboard() {
  const leaderboard = JSON.parse(localStorage.getItem("f1Leaderboard")) || [];
  let boardHTML = "<h2>🏆 Leaderboard</h2><ol>";
  leaderboard.forEach(s => boardHTML += `<li>Score: ${s}</li>`);
  boardHTML += "</ol>";
  leaderboardDiv.innerHTML = boardHTML;
}

function drawTrophy(x, y) {
  ctx.save();
  ctx.translate(x + gridSize / 2, y + gridSize / 2);

  // Trophy cup
  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.ellipse(0, -4, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trophy base
  ctx.fillStyle = "#b8860b";
  ctx.fillRect(-7, 8, 14, 5);

  // Trophy stem
  ctx.fillStyle = "#FFD700";
  ctx.fillRect(-3, 4, 6, 6);

  // Trophy handles
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-8, -2, 7, Math.PI * 0.7, Math.PI * 1.3, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -2, 7, Math.PI * 1.7, Math.PI * 0.3, false);
  ctx.stroke();

  ctx.restore();
}

function drawTrackBackground() {
  // Draw grass/background
  ctx.fillStyle = "#228B22";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw street circuit (closed loop)
  ctx.save();
  ctx.strokeStyle = "#888";
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.moveTo(120, 520);
  ctx.lineTo(680, 520);
  ctx.lineTo(700, 400);
  ctx.lineTo(200, 400);
  ctx.lineTo(180, 250);
  ctx.lineTo(700, 250);
  ctx.lineTo(700, 120);
  ctx.lineTo(120, 120);
  ctx.lineTo(120, 520); // Connect back to start
  ctx.closePath();
  ctx.stroke();

  // Draw white dashed center line
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 4;
  ctx.setLineDash([20, 20]);
  ctx.beginPath();
  ctx.moveTo(120, 520);
  ctx.lineTo(680, 520);
  ctx.lineTo(700, 400);
  ctx.lineTo(200, 400);
  ctx.lineTo(180, 250);
  ctx.lineTo(700, 250);
  ctx.lineTo(700, 120);
  ctx.lineTo(120, 120);
  ctx.lineTo(120, 520); // Connect back to start
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function placeOilSpots(count) {
  oilSpots = [];
  for (let i = 0; i < count; i++) {
    oilSpots.push({
      x: Math.floor(Math.random() * canvas.width / gridSize) * gridSize,
      y: Math.floor(Math.random() * canvas.height / gridSize) * gridSize
    });
  }
}

function placeTrophies(count) {
  trophies = [];
  for (let i = 0; i < count; i++) {
    trophies.push({
      x: Math.floor(Math.random() * canvas.width / gridSize) * gridSize,
      y: Math.floor(Math.random() * canvas.height / gridSize) * gridSize
    });
  }
}

canvas.width = 800;
canvas.height = 600;