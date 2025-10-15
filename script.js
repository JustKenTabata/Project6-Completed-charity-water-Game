// Variables to control game state

let gameRunning = false; // Keeps track of whether game is active or not
let dropMaker; // Will store our timer that creates drops regularly
let timerInterval; // Will store our timer for the countdown
let score = 0; // Player's score
let timeLeft = 30; // Game time in seconds
let hardMode = false; // Track if hard mode is enabled

const winMessages = [
  "Amazing! You’re a water drop master!",
  "Fantastic! You caught so many drops!",
  "Winner! You’ve got great reflexes!",
  "Incredible! You saved the day!",
  "Champion! You reached the top score!"
];
const loseMessages = [
  "Try again! You can do it!",
  "Keep practicing! More drops await!",
  "Almost there! Give it another shot!",
  "Don’t give up! Catch more drops next time!",
  "So close! Try for 20 points!"
];

// Milestone messages and their score thresholds
const milestones = [
  { score: 5, message: "Nice start! Keep going!" },
  { score: 10, message: "Halfway there!" },
  { score: 15, message: "So close to the top!" }
];

let milestonesReached = []; // Track which milestones have been shown

// Wait for button click to start the game
document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("reset-btn").addEventListener("click", resetGame);
document.getElementById("hardmode").addEventListener("click", function() {
  hardMode = !hardMode;
  this.classList.toggle("active", hardMode);
});

function resetGame() {
  // Stop any running intervals
  clearInterval(dropMaker);
  clearInterval(timerInterval);
  gameRunning = false;
  // Reset score and timer
  score = 0;
  timeLeft = 30;
  document.getElementById("score").textContent = score;
  document.getElementById("time").textContent = timeLeft;
  // Remove all drops
  document.querySelectorAll('.water-drop').forEach(drop => drop.remove());
  // Hide end message
  document.getElementById('message').style.display = 'none';
  document.getElementById('hardmode').disabled = false;
  milestonesReached = [];
}

function startGame() {
  // Prevent multiple games from running at once
  if (gameRunning) return;

  gameRunning = true;

  // Reset score and timer at the start of the game
  timeLeft = 30;
  document.getElementById("time").textContent = timeLeft;
  score = 0;
  document.getElementById("score").textContent = score;

  // Hide end message
  document.getElementById('message').style.display = 'none';
  document.getElementById('hardmode').disabled = true;

  // Create new drops every second (1000 milliseconds)
  dropMaker = setInterval(createDrop, 1000);

  // Start countdown timer
  timerInterval = setInterval(() => {
    timeLeft--;
    document.getElementById("time").textContent = timeLeft;
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  gameRunning = false;
  clearInterval(dropMaker);
  clearInterval(timerInterval);
  // Remove all remaining drops
  document.querySelectorAll('.water-drop').forEach(drop => drop.remove());

  // Pick and show a message based on score
  const messageDiv = document.getElementById('message');
  let message = '';
  if (score >= 20) {
    message = winMessages[Math.floor(Math.random() * winMessages.length)];
    messageDiv.style.color = '#1e90ff'; // blue for win
  } else {
    message = loseMessages[Math.floor(Math.random() * loseMessages.length)];
    messageDiv.style.color = '#d32f2f'; // red for lose
  }
  messageDiv.textContent = message;
  messageDiv.style.display = 'block';
}

function createDrop() {
  // Create a new div element that will be our water drop
  const drop = document.createElement("div");

  // 25% chance to be a bad drop (obstacle)
  const isBadDrop = Math.random() < 0.25;
  drop.className = isBadDrop ? "water-drop bad-drop" : "water-drop";

  // Make drops different sizes for visual variety
  const initialSize = 60;
  const sizeMultiplier = Math.random() * 0.8 + 0.5;
  const size = initialSize * sizeMultiplier;
  drop.style.width = drop.style.height = `${size}px`;

  // Position the drop randomly across the game width
  // Subtract 60 pixels to keep drops fully inside the container
  const gameWidth = document.getElementById("game-container").offsetWidth;
  const xPosition = Math.random() * (gameWidth - 60);
  drop.style.left = xPosition + "px";

  // Make drops fall for 4 seconds
  drop.style.animationDuration = "4s";

  // Add the new drop to the game screen
  document.getElementById("game-container").appendChild(drop);

  // Add click event: good drop increases score, bad drop decreases score
  drop.addEventListener("click", () => {
    if (isBadDrop) {
      score = Math.max(0, score - (hardMode ? 0.5 : 1));
      drop.classList.add('hit-bad');
    } else {
      score += (hardMode ? 0.5 : 1);
    }
    // Show score as integer if normal, as .5 if hard
    document.getElementById("score").textContent =
      (score % 1 === 0) ? score : score.toFixed(1);

    // --- Milestone logic ---
    milestones.forEach(milestone => {
      // Only trigger for integer scores (not .5 in hard mode)
      if (
        score >= milestone.score &&
        !milestonesReached.includes(milestone.score) &&
        score % 1 === 0
      ) {
        showMilestone(milestone.message);
        milestonesReached.push(milestone.score);
      }
    });

    setTimeout(() => drop.remove(), isBadDrop ? 120 : 0);
    if (!isBadDrop) drop.remove();
  });

  // Remove drops that reach the bottom (weren't clicked)
  drop.addEventListener("animationend", () => {
    drop.remove(); // Clean up drops that weren't caught
  });
}

// Show milestone message briefly above the game
function showMilestone(msg) {
  let milestoneDiv = document.getElementById('milestone-message');
  if (!milestoneDiv) {
    milestoneDiv = document.createElement('div');
    milestoneDiv.id = 'milestone-message';
    milestoneDiv.style.position = 'fixed';
    milestoneDiv.style.top = '32px';
    milestoneDiv.style.left = '50%';
    milestoneDiv.style.transform = 'translateX(-50%)';
    milestoneDiv.style.background = '#FFC907';
    milestoneDiv.style.color = '#2E9DF7';
    milestoneDiv.style.fontSize = '2rem';
    milestoneDiv.style.fontWeight = 'bold';
    milestoneDiv.style.padding = '12px 32px';
    milestoneDiv.style.borderRadius = '12px';
    milestoneDiv.style.boxShadow = '0 4px 24px 0 rgba(46,157,247,0.10)';
    milestoneDiv.style.zIndex = '1000';
    milestoneDiv.style.opacity = '0';
    milestoneDiv.style.transition = 'opacity 0.3s';
    document.body.appendChild(milestoneDiv);
  }
  milestoneDiv.textContent = msg;
  milestoneDiv.style.opacity = '1';
  setTimeout(() => {
    milestoneDiv.style.opacity = '0';
  }, 1600);
}
