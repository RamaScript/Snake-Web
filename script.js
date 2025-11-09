// Snake game - simple, self-contained
(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const statusEl = document.getElementById("status");
  const playBtn = document.getElementById("play");
  const pauseBtn = document.getElementById("pause");
  const restartBtn = document.getElementById("restart");

  const tileCount = 20; // grid 20x20
  const tileSize = canvas.width / tileCount;
  let snake = [];
  let direction = { x: 1, y: 0 };
  let nextDirection = { x: 1, y: 0 };
  let food = { x: 0, y: 0 };
  let score = 0;
  let running = false;
  let timer = null;
  const tickMs = 100; // speed

  function resetGame() {
    snake = [
      { x: 9, y: 9 },
      { x: 8, y: 9 },
      { x: 7, y: 9 },
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    placeFood();
    score = 0;
    updateHud();
    running = false;
    clearInterval(timer);
    timer = null;
    statusEl.textContent = "Press Play to start";
    playBtn.disabled = false;
    pauseBtn.disabled = true;
  }

  function placeFood() {
    // pick a location not occupied by snake
    let x, y, collision;
    do {
      x = Math.floor(Math.random() * tileCount);
      y = Math.floor(Math.random() * tileCount);
      collision = snake.some((s) => s.x === x && s.y === y);
    } while (collision);
    food = { x, y };
  }

  function updateHud() {
    scoreEl.textContent = `Score: ${score}`;
  }

  function gameTick() {
    // apply nextDirection but prevent 180-degree
    if (nextDirection.x !== -direction.x || nextDirection.y !== -direction.y) {
      direction = nextDirection;
    }

    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // wall collision -> game over
    if (
      head.x < 0 ||
      head.x >= tileCount ||
      head.y < 0 ||
      head.y >= tileCount
    ) {
      return gameOver();
    }

    // self collision
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    // food
    if (head.x === food.x && head.y === food.y) {
      score += 1;
      updateHud();
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function draw() {
    // clear
    ctx.fillStyle = "#071630";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // grid (optional subtle)
    ctx.strokeStyle = "rgba(255,255,255,0.02)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= tileCount; i++) {
      // vertical
      //ctx.beginPath();ctx.moveTo(i*tileSize,0);ctx.lineTo(i*tileSize,canvas.height);ctx.stroke();
      // horizontal
      //ctx.beginPath();ctx.moveTo(0,i*tileSize);ctx.lineTo(canvas.width,i*tileSize);ctx.stroke();
    }

    // draw food
    ctx.fillStyle = "#ff4d4d";
    drawRect(food.x, food.y);

    // draw snake
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      ctx.fillStyle = i === 0 ? "#22c55e" : "#7ee787";
      drawRect(s.x, s.y, i === 0);
    }
  }

  function drawRect(x, y, isHead) {
    const pad = isHead ? 1 : 2;
    const px = x * tileSize + pad;
    const py = y * tileSize + pad;
    const size = tileSize - pad * 2;
    ctx.fillRect(px, py, size, size);
  }

  function gameOver() {
    running = false;
    clearInterval(timer);
    timer = null;
    statusEl.textContent = `Game Over — final score ${score}`;
    playBtn.disabled = false;
    pauseBtn.disabled = true;
    draw();
  }

  function startGame() {
    if (running) return;
    running = true;
    playBtn.disabled = true;
    pauseBtn.disabled = false;
    statusEl.textContent = "Running";
    if (timer) clearInterval(timer);
    timer = setInterval(gameTick, tickMs);
    canvas.focus();
  }

  function pauseGame() {
    if (!running) return;
    running = false;
    clearInterval(timer);
    timer = null;
    statusEl.textContent = "Paused";
    playBtn.disabled = false;
    pauseBtn.disabled = true;
  }

  // controls
  document.addEventListener("keydown", (e) => {
    const k = e.key;
    if (["ArrowUp", "w", "W"].includes(k)) nextDirection = { x: 0, y: -1 };
    if (["ArrowDown", "s", "S"].includes(k)) nextDirection = { x: 0, y: 1 };
    if (["ArrowLeft", "a", "A"].includes(k)) nextDirection = { x: -1, y: 0 };
    if (["ArrowRight", "d", "D"].includes(k)) nextDirection = { x: 1, y: 0 };

    if (k === " ") {
      // space toggles
      if (running) pauseGame();
      else startGame();
    }
  });

  playBtn.addEventListener("click", () => startGame());
  pauseBtn.addEventListener("click", () => pauseGame());
  restartBtn.addEventListener("click", () => {
    resetGame();
    startGame();
  });

  // initialize
  resetGame();
  draw();

  // make canvas focusable and respond to clicks for mobile
  canvas.addEventListener("click", () => {
    canvas.focus();
  });
})();
