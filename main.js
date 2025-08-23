const canvas = document.getElementById("starry-background");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Array to hold star objects
const stars = [];

function createStars(count) {
    stars.length = 0; // Clear previous stars
    for (let i = 0; i < count; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5 + 0.5,
            speed: Math.random() * 0.2 + 0.05,
            alpha: Math.random(),
            alphaChange: Math.random() * 0.01
        });
    }
}

function animateStars() {
    // Paint the background each frame
    ctx.fillStyle = "#1b2735";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let star of stars) {
        // Twinkle effect
        star.alpha += star.alphaChange;
        if (star.alpha <= 0 || star.alpha >= 1) {
            star.alphaChange *= -1;
        }

        // Move downward slowly
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }

        // Draw the star
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();
    }

    requestAnimationFrame(animateStars);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createStars(200);
}

window.addEventListener("resize", resizeCanvas);

// Start
resizeCanvas();
animateStars();




// ======================= UI Controller =======================
const UIController = (() => {
  const startButton = document.querySelector('.startButton');
  const startGameButton = document.querySelector('.startGameButton');
  const resetButton = document.querySelector('.resetButton');
  const startSection = document.querySelector('.startSection');
  const gameSection = document.querySelector('.gameSection');
  const title = document.querySelector('.title');

  const fadeIn = (section) => {
    section.style.display = 'flex';
    setTimeout(() => {
      section.classList.add('show');
    }, 10);
  };

  const fadeOut = (section) => {
    section.classList.remove('show');
    setTimeout(() => {
      section.style.display = 'none';
    }, 400);
  };

  const updatePlayerLabels = (player1, player2) => {
    document.getElementById('player1ScoreName').textContent = player1 + ' (X)';
    document.getElementById('player2ScoreName').textContent = player2 + ' (O)';
  };

  const resetUI = () => {
    document.getElementById('player1Name').value = '';
    document.getElementById('player2Name').value = '';
    document.getElementById('player1ScoreName').textContent = 'Player X';
    document.getElementById('player2ScoreName').textContent = 'Player O';
    document.querySelectorAll('.playerScore').forEach(scoreEl => scoreEl.textContent = '0');
  };

  return {
    startButton,
    startGameButton,
    resetButton,
    startSection,
    gameSection,
    title,
    fadeIn,
    fadeOut,
    updatePlayerLabels,
    resetUI
  };
})();


// ======================= Audio Controller =======================
const AudioController = (() => {
  const bgMusic = document.getElementById('bgMusic');
  const winSound = document.getElementById('winSound');

  const playBgMusic = () => {
    bgMusic.volume = 0.4;
    bgMusic.play().catch(err => console.error("Failed to play background music:", err));
  };

  const stopBgMusic = () => {
    bgMusic.pause();
    bgMusic.currentTime = 0;
  };

  const playWinSound = (callback) => {
    stopBgMusic();
    winSound.currentTime = 0;
    winSound.play().catch(err => console.error("Failed to play win sound:", err));
    winSound.onended = () => {
      callback();
      playBgMusic();
    };
  };

  return { playBgMusic, stopBgMusic, playWinSound };
})();


// ======================= Game Board =======================
const GameBoard = (() => {
  let currentPlayer = 'X';
  let board = Array(9).fill(null);
  let gameActive = true;

  const gameCells = document.querySelectorAll('.gameCell');
  const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const checkWinner = () =>
    winningCombinations.some(([a, b, c]) =>
      board[a] && board[a] === board[b] && board[a] === board[c]
    );

  const updateScore = (player) => {
    const scoreEls = document.querySelectorAll('.playerScore');
    if (player === 'X') {
      scoreEls[0].textContent = parseInt(scoreEls[0].textContent) + 1;
    } else {
      scoreEls[1].textContent = parseInt(scoreEls[1].textContent) + 1;
    }
  };

  const resetBoard = () => {
    board.fill(null);
    gameCells.forEach(cell => cell.textContent = '');
    currentPlayer = 'X';
    gameActive = true;
  };

  const handleMove = (index) => {
    if (board[index] || !gameActive) return;

    board[index] = currentPlayer;
    gameCells[index].textContent = currentPlayer;

    if (checkWinner()) {
      updateScore(currentPlayer);
      gameActive = false;
      AudioController.playWinSound(() => {
        alert(`Player ${currentPlayer} wins!`);
        resetBoard();
      });
      return;
    }

    if (board.every(cell => cell !== null)) {
      gameActive = false;
      setTimeout(() => {
        alert("It's a draw!");
        resetBoard();
      }, 200);
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  };

  gameCells.forEach(cell => {
    cell.addEventListener('click', () => handleMove(cell.dataset.index));
  });

  return { resetBoard };
})();


// ======================= Game Controller =======================
const GameController = (() => {
  const { startButton, startGameButton, resetButton, startSection, gameSection, title, fadeIn, fadeOut, updatePlayerLabels, resetUI } = UIController;

  startButton.addEventListener('click', () => {
    startButton.classList.add('hide');
    setTimeout(() => {
      startButton.style.display = 'none';
      fadeIn(startSection);
      title.textContent = 'Enter Players Names';
    }, 500);
  });

  startGameButton.addEventListener('click', () => {
    AudioController.playBgMusic();

    const player1 = document.getElementById('player1Name').value.trim();
    const player2 = document.getElementById('player2Name').value.trim();

    if (!player1 || !player2) {
      alert('Please enter names for both players.');
      return;
    }

    updatePlayerLabels(player1, player2);
    fadeOut(startSection);
    setTimeout(() => {
      fadeIn(gameSection);
      title.textContent = 'Game Started';
    }, 400);
  });

  resetButton.addEventListener('click', () => {
    AudioController.stopBgMusic();
    resetUI();
    GameBoard.resetBoard();
    fadeOut(gameSection);
    fadeOut(startSection);
    setTimeout(() => {
      startButton.style.display = 'block';
      startButton.classList.remove('hide');
      title.textContent = 'TIC TAC TOE';
    }, 500);
  });
})();
