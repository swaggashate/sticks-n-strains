// ==========================
// STATE OBJECTS
// ==========================

const gameState = {
  currentTurn: "player",
  turnPhase: "transfer",
  gameOver: false,
};

const playerState = {
  left: 6,
  right: 6,
  strain: 0
};

const cpuState = {
  left: 6,
  right: 6,
  strain: 0
};

// ==========================
// DOM REFERENCES
// ==========================

const takeButtons = document.querySelectorAll(".take-btn");
const transferButtons = document.querySelectorAll(".transfer-btn");
const skipBtn = document.getElementById("skip");

const statusText = document.querySelector(".statustxt");

const playerStrainText = document.getElementById("playerStrain");
const cpuStrainText = document.getElementById("cpuStrain");

const playerLeftContainer = document.getElementById("playerContainerLeft");
const playerRightContainer = document.getElementById("playerContainerRight");
const cpuLeftContainer = document.getElementById("cpuContainerLeft");
const cpuRightContainer = document.getElementById("cpuContainerRight");

// ==========================
// GAME START
// ==========================

function game() {
  document.querySelector(".gamebox-wrapper").style.display = "block";
  document.getElementById("instBox").style.display = "none";

  attachEventListeners();
  renderer();
  turnTracker();
}

// ==========================
// EVENT LISTENERS
// ==========================

function attachEventListeners() {

  // TAKE BUTTONS
  document.getElementById("take1Left").onclick = () => takeProcessor("player", "left", 1);
  document.getElementById("take2Left").onclick = () => takeProcessor("player", "left", 2);
  document.getElementById("take1Right").onclick = () => takeProcessor("player", "right", 1);
  document.getElementById("take2Right").onclick = () => takeProcessor("player", "right", 2);

  // TRANSFER BUTTONS
  document.getElementById("transfer1Left").onclick = () => transfer("player", "right", 1);
  document.getElementById("transfer2Left").onclick = () => transfer("player", "right", 2);
  document.getElementById("transfer1Right").onclick = () => transfer("player", "left", 1);
  document.getElementById("transfer2Right").onclick = () => transfer("player", "left", 2);

  skipBtn.onclick = () => {
    if (gameState.currentTurn === "player" && gameState.turnPhase === "transfer") {
      gameState.turnPhase = "take";
      turnTracker();
    }
  };
}

// ==========================
// STRAIN LOGIC
// ==========================

function strainProcessor(subject, amount) {
  const state = subject === "player" ? playerState : cpuState;

  if (amount === 1) state.strain--;
  if (amount === 2) state.strain++;

  if (state.strain > 2) state.strain = 2;
  if (state.strain < -2) state.strain = -2;
}

function strainOptions() {
  const strain = playerState.strain;

  const takeOneButtons = document.querySelectorAll(".take-one");
  const takeTwoButtons = document.querySelectorAll(".take-two");

  takeOneButtons.forEach(btn => btn.disabled = false);
  takeTwoButtons.forEach(btn => btn.disabled = false);

  if (strain === 2 || strain === -1) {
    takeTwoButtons.forEach(btn => btn.disabled = true);
  }

  if (strain === -2) {
    takeOneButtons.forEach(btn => btn.disabled = true);
  }
}

// ==========================
// RENDER FUNCTION
// ==========================

function renderer() {

  function draw(container, count) {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const stick = document.createElement("div");
      stick.classList.add("stick");
      container.appendChild(stick);
    }
  }

  draw(playerLeftContainer, playerState.left);
  draw(playerRightContainer, playerState.right);
  draw(cpuLeftContainer, cpuState.left);
  draw(cpuRightContainer, cpuState.right);

  playerStrainText.textContent = "Strain: " + playerState.strain;
  cpuStrainText.textContent = "Strain: " + cpuState.strain;
}

// ==========================
// TRANSFER LOGIC
// ==========================

function transfer(subject, direction, amount) {

  if (gameState.turnPhase !== "transfer") return;

  const state = subject === "player" ? playerState : cpuState;

  if (direction === "left" && state.right >= amount) {
    state.right -= amount;
    state.left += amount;
  }

  if (direction === "right" && state.left >= amount) {
    state.left -= amount;
    state.right += amount;
  }

  gameState.turnPhase = "take";
  renderer();
  turnTracker();
}

// ==========================
// TAKE LOGIC
// ==========================

function takeProcessor(subject, targetSide, amount) {

  if (gameState.turnPhase !== "take") return;

  const attacker = subject === "player" ? playerState : cpuState;
  const defender = subject === "player" ? cpuState : playerState;

  if (defender[targetSide] < amount) return;

  defender[targetSide] -= amount;

  // add sticks to smallest container
  const smaller = attacker.left < attacker.right ? "left" :
    attacker.right < attacker.left ? "right" : null;

  if (smaller) {
    attacker[smaller] += amount;
  } else {
    const half = Math.floor(amount / 2);
    attacker.left += half;
    attacker.right += half;
    if (amount % 2 !== 0) attacker.left += 1;
  }

  strainProcessor(subject, amount);

  renderer();
  endTurnProcess(subject);
}

// ==========================
// TURN LOGIC
// ==========================

function endTurnProcess(subject) {

  // LOSE condition
  if (playerState.left <= 0 || playerState.right <= 0) {
    statusText.textContent = "You lose!";
    gameState.gameOver = true;
    return;
  }

  // WIN condition
  if (cpuState.left <= 0 || cpuState.right <= 0) {
    statusText.textContent = "You win!";
    gameState.gameOver = true;
    return;
  }

  // Switch turn
  gameState.currentTurn = subject === "player" ? "cpu" : "player";
  gameState.turnPhase = "transfer";

  turnTracker();
}

function turnTracker() {

  if (gameState.gameOver) return;

  // Disable all by default
  takeButtons.forEach(btn => btn.disabled = true);
  transferButtons.forEach(btn => btn.disabled = true);
  skipBtn.disabled = true;

  if (gameState.currentTurn === "player") {

    if (gameState.turnPhase === "transfer") {
      transferButtons.forEach(btn => btn.disabled = false);
      skipBtn.disabled = false;
      statusText.textContent = "Your turn - Transfer phase";
    }

    if (gameState.turnPhase === "take") {
      takeButtons.forEach(btn => btn.disabled = false);
      strainOptions();
      statusText.textContent = "Your turn - Take phase";
    }

  } else {
    statusText.textContent = "CPU thinking...";
    setTimeout(cpuTurn, 800);
  }
}

// ==========================
// SIMPLE CPU AI
// ==========================

function cpuTurn() {

  if (gameState.gameOver) return;

  // CPU transfer randomly
  const move = Math.random() > 0.5 ? 1 : 2;
  const direction = Math.random() > 0.5 ? "left" : "right";

  transfer("cpu", direction, move);

  setTimeout(() => {

    let amount = cpuState.strain === -2 ? 2 :
      cpuState.strain === 2 || cpuState.strain === -1 ? 1 :
        Math.random() > 0.5 ? 1 : 2;

    const target = cpuState.strain > 0 ?
      (playerState.left > playerState.right ? "left" : "right") :
      (Math.random() > 0.5 ? "left" : "right");

    takeProcessor("cpu", target, amount);

  }, 500);
}