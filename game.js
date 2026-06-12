// Ball
const BALL_SIZE = 14;
let ballX = 240;
let ballY = 180;
let ballSpeedX = 3;
let ballSpeedY = -3;

// Paddle
const PADDLE_W = 80;
const PADDLE_H = 12;
const PADDLE_Y = 330;
let paddleX = 200;

// Trail
let trail = [];
const TRAIL_LENGTH = 12;

//bricks
const BRICK_ROWS = 4;
const BRICK_COLS = 8;
const BRICK_W = 52;
const BRICK_H = 18;
const BRICK_GAP = 6;
let bricks = [];
const brick_colors = [
  { value: "red", weight: 4 },
  { value: "pink", weight: 2 },
  { value: "green", weight: 2 },
  { value: "normal", weight: 5 },
];

let score = 0;

let gameState = "playing";
let lives = 3;

function colorRandomizer(colors) {
  const total = colors.reduce((sum, col) => sum + col.weight, 0);
  let r = Math.random() * total;
  return colors.find((col) => (r -= col.weight) < 0).value;
}

function setup() {
  createCanvas(480, 360).parent("game");

  // Build the grid
  for (let row = 0; row < BRICK_ROWS; row++) {
    for (let col = 0; col < BRICK_COLS; col++) {
      bricks.push({
        x: 11 + col * (BRICK_W + BRICK_GAP),
        y: 40 + row * (BRICK_H + BRICK_GAP),
        alive: true,
        color: colorRandomizer(brick_colors),
      });
    }
  }
}

function trailEffect() {
  trail.push({ x: ballX, y: ballY });
  if (trail.length > TRAIL_LENGTH) {
    trail.shift();
  }

  for (let i = 0; i < trail.length; i++) {
    fill(236, 228, 210, i * 12);
    circle(trail[i].x, trail[i].y, BALL_SIZE * (i / trail.length));
  }
}

function draw() {
  background("#1d1a16");

  if (gameState === "playing") {
    playGame();
  } else {
    showEndScreen();
  }
}

function colorBrick(b) {
  if (b.color === "red") {
    return "#dc143c";
  } else if (b.color === "pink") {
    return "#fc03c2";
  } else if (b.color === "green") {
    return "#07e07b";
  } else {
    return "#c2c395";
  }
}
function brickCollision(brick) {
  brick.alive = false;
  ballSpeedX = -ballSpeedX;
  if (brick.color === "red") {
    score = score + 67;
    ballSpeedY = -ballSpeedY * 1.2;
  } else if (brick.color === "pink") {
    score = score + 10;
    teleport();
  } else if (brick.color === "green") {
    score = score + 5;
    ballSpeedY = -ballSpeedY * 0.6;
  } else {
    score = score + 1;
    ballSpeedY = -ballSpeedY;
  }
}
function teleport() {
  let ranX, ranY;
  let isSafe = false;

  while (!isSafe) {
    ranX = Math.floor(Math.random() * (width - BALL_SIZE)) + BALL_SIZE / 2;
    ranY = Math.floor(Math.random() * (PADDLE_Y - 50));

    for (let brickt of bricks) {
      if (brickt.alive) {
        if (
          ranX > brickt.x &&
          ranX < brickt.x + BRICK_W &&
          ranY > brickt.y &&
          ranY < brickt.y + BRICK_H
        ) {
          break;
        }
      }
    }
    isSafe = true;
  }
  ballSpeedY = -ballSpeedY;
  ballX = ranX;
  ballY = ranY;
}
function playGame() {
  // Draw the Bricks
  for (const brick of bricks) {
    if (brick.alive) {
      fill(colorBrick(brick));
      rect(brick.x, brick.y, BRICK_W, BRICK_H);

      if (
        ballX >= brick.x &&
        ballX <= brick.x + BRICK_W &&
        ballY >= brick.y &&
        ballY <= brick.y + BRICK_H
      ) {
        brickCollision(brick);
      }
    }
  }

  // Draw the ball at the position
  fill("#ff5470");
  noStroke();
  circle(ballX, ballY, BALL_SIZE);

  //trailEffect();

  if (ballX < BALL_SIZE / 2 || ballX > width - BALL_SIZE / 2) {
    ballSpeedX = -ballSpeedX;
  }

  if (ballY < BALL_SIZE / 2) {
    ballSpeedY = -ballSpeedY;
  }

  ballX = ballX + ballSpeedX;
  ballY = ballY + ballSpeedY;

  paddleX = constrain(mouseX - PADDLE_W / 2, 0, width - PADDLE_W);
  fill("#95b7c4");
  rect(paddleX, PADDLE_Y, PADDLE_W, PADDLE_H);

  if (
    ballSpeedY > 0 &&
    ballY + BALL_SIZE / 2 >= PADDLE_Y &&
    ballY + BALL_SIZE / 2 <= PADDLE_Y + PADDLE_H &&
    ballX >= paddleX &&
    ballX <= paddleX + PADDLE_W
  ) {
    ballSpeedY = -ballSpeedY * 1.08;
  }
  if (ballY > height + BALL_SIZE) {
    lives = lives - 1;
    if (lives === 0) {
      gameState = "lost";
    } else {
      resetBall();
    }
  }

  if (ballSpeedY === 0) {
    ballSpeedY = -6;
  }
  //score
  fill("#ffffff");
  stroke("#ece4d2");
  rect(8, 6, 100, 24, 4);
  fill("#000080");
  textSize(14);
  text(`Score: ${score}`, 10, 22);

  // lives
  fill("#ffffff");
  stroke("#ece4d2");
  rect(width - 70, 6, 100, 24, 4);
  fill("#000080");
  textSize(14);
  text(`Lives: ${lives}`, width - 70, 22);

  //Check if Win
  if (bricks.every((brick) => brick.alive === false)) {
    gameState = "won";
  }
}

function showEndScreen() {
  textAlign(CENTER, CENTER);
  textSize(36);
  fill("#ece4d2");
  if (gameState === "won") {
    text("You Win!", width / 2, height / 2);
  } else {
    text("Game Over", width / 2, height / 2);
  }
  textSize(16);
  text(
    `Final score: ${score} - click to play again`,
    width / 2,
    height / 2 + 40,
  );
}

function mousePressed() {
  if (gameState !== "playing") {
    score = 0;
    lives = 3;
    for (const brick of bricks) {
      brick.alive = true;
    }
    resetBall();
    textAlign(LEFT, BASELINE);
    gameState = "playing";
  }
}

function resetBall() {
  ballX = width / 2;
  ballY = height / 2;
  ballSpeedX = 3;
  ballSpeedY = -3;
}
