const menu = document.getElementById("menu");
const playBtn = document.getElementById("play-btn");

const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const retryBtn = document.getElementById("retry");
const gameOverText = document.getElementById("game-over");
const pauseBtn = document.getElementById("pause-btn");

let enemies = [];
let keys = {};
let score = 0;
let alive = false;
let paused = false;
let playerX = 185;

let enemySpeed = 4;
let spawnRate = 900;
let scoreTimer = null;
let spawnTimer = null;

/* NEW: Score rate variable */
let scoreRate = 60;

const sfx = {
  hit: new Audio(
    "https://cdn.pixabay.com/audio/2022/03/15/audio_cafbaa2e48.mp3"
  ),
  level: new Audio(
    "https://cdn.pixabay.com/audio/2022/03/15/audio_3aeb2b2c58.mp3"
  ),
};

document.addEventListener("keydown", (e) => (keys[e.key] = true));
document.addEventListener("keyup", (e) => (keys[e.key] = false));

function movePlayer() {
  if (!alive || paused) return;

  if (keys["ArrowLeft"] || keys["a"]) playerX -= 6;
  if (keys["ArrowRight"] || keys["d"]) playerX += 6;

  if (playerX < 0) playerX = 0;
  if (playerX > 350) playerX = 350;

  player.style.left = playerX + "px";
}

function spawnEnemy() {
  if (!alive || paused) return;

  const e = document.createElement("div");
  e.classList.add("enemy");
  e.style.left = Math.floor(Math.random() * 340) + "px";
  game.appendChild(e);
  enemies.push({ el: e, y: -150 });
}

// fixed: corrected enemy dimensions for accurate collision detection
function checkCollision(px, py, ex, ey) {
  return ex < px + 55 && ex + 70 > px && ey < py + 55 && ey + 87 > py;
}

function gameOver() {
  alive = false;
  sfx.hit.play();

  clearInterval(scoreTimer);
  clearInterval(spawnTimer);

  gameOverText.style.display = "block";
  retryBtn.style.display = "block";
}

function update() {
  if (!alive || paused) return;

  movePlayer();

  enemies.forEach((obj) => {
    obj.y += enemySpeed;
    obj.el.style.top = obj.y + "px";

    const ex = parseInt(obj.el.style.left);
    const ey = obj.y;

    if (checkCollision(playerX, 575, ex, ey)) {
      gameOver();
    }
  });

  requestAnimationFrame(update);
}

/* NEW: Dynamic score system tied to speed */
function startScoreCounter() {
  clearInterval(scoreTimer);

  scoreTimer = setInterval(() => {
    if (!alive || paused) return;

    score++;
    scoreText.textContent = "Score: " + score;

    /* Level up */
    if (score % 500 === 0) {
      enemySpeed += 1.3;
      sfx.level.play();

      /* Speed up score gain */
      scoreRate = Math.max(15, scoreRate - 10);
      startScoreCounter();
    }
  }, scoreRate);
}

function startGame() {
  menu.style.display = "none";

  enemies.forEach((e) => e.el.remove());
  enemies = [];

  score = 0;
  enemySpeed = 4;
  scoreRate = 60; // reset score speed
  alive = true;
  paused = false;

  player.style.display = "block";
  scoreText.style.display = "block";
  pauseBtn.style.display = "block";

  retryBtn.style.display = "none";
  gameOverText.style.display = "none";

  scoreText.textContent = "Score: 0";
  pauseBtn.textContent = "PAUSE";

  /* Start dynamic score system */
  startScoreCounter();

  spawnTimer = setInterval(spawnEnemy, spawnRate);

  update();
}

pauseBtn.onclick = () => {
  if (!alive) return;
  paused = !paused;
  pauseBtn.textContent = paused ? "RESUME" : "PAUSE";
  if (!paused) update();
};

retryBtn.onclick = startGame;
playBtn.onclick = startGame;
