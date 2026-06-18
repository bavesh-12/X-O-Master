(function () {
  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  let board = Array(9).fill(null);
  let playerSymbol = 'X';
  let aiSymbol = 'O';
  let currentPlayer = 'X';
  let gameOver = false;
  let scores = { player: 0, ai: 0, draw: 0 };

  const els = {
    setup: document.getElementById('setup'),
    gameArea: document.getElementById('game-area'),
    board: document.getElementById('board'),
    cells: document.querySelectorAll('.cell'),
    status: document.getElementById('status'),
    scorePlayer: document.getElementById('score-player'),
    scoreAi: document.getElementById('score-ai'),
    scoreDraw: document.getElementById('score-draw'),
    startGame: document.getElementById('start-game'),
    newRound: document.getElementById('new-round'),
    resetScores: document.getElementById('reset-scores'),
    changeSide: document.getElementById('change-side'),
    overlay: document.getElementById('overlay'),
    overlayIcon: document.getElementById('overlay-icon'),
    overlayTitle: document.getElementById('overlay-title'),
    overlayMessage: document.getElementById('overlay-message'),
    overlayBtn: document.getElementById('overlay-btn'),
  };

  document.querySelectorAll('.symbol-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.symbol-btn').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      playerSymbol = btn.dataset.symbol;
      aiSymbol = playerSymbol === 'X' ? 'O' : 'X';
    });
  });

  function checkWinner(b) {
    for (const [a, c, d] of WIN_LINES) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line: [a, c, d] };
    }
    if (b.every((cell) => cell !== null)) return { winner: 'draw' };
    return null;
  }

  function minimax(b, isMaximizing, ai, human) {
    const result = checkWinner(b);
    if (result) {
      if (result.winner === ai) return 1;
      if (result.winner === human) return -1;
      return 0;
    }

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!b[i]) {
          b[i] = ai;
          best = Math.max(best, minimax(b, false, ai, human));
          b[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!b[i]) {
          b[i] = human;
          best = Math.min(best, minimax(b, true, ai, human));
          b[i] = null;
        }
      }
      return best;
    }
  }

  function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = aiSymbol;
        const score = minimax(board, false, aiSymbol, playerSymbol);
        board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    return bestMove;
  }

  function renderBoard() {
    els.cells.forEach((cell, i) => {
      cell.textContent = board[i] || '';
      cell.className = 'cell' + (board[i] ? ' ' + board[i].toLowerCase() : '');
      cell.disabled = gameOver || board[i] !== null;
    });
  }

  function highlightWin(line) {
    line.forEach((i) => els.cells[i].classList.add('win'));
  }

  function updateScores() {
    els.scorePlayer.textContent = scores.player;
    els.scoreAi.textContent = scores.ai;
    els.scoreDraw.textContent = scores.draw;
  }

  function showOverlay(icon, title, message) {
    els.overlayIcon.textContent = icon;
    els.overlayTitle.textContent = title;
    els.overlayMessage.textContent = message;
    els.overlay.classList.remove('hidden');
  }

  function hideOverlay() {
    els.overlay.classList.add('hidden');
  }

  function endGame(result) {
    gameOver = true;
    els.cells.forEach((c) => (c.disabled = true));

    if (result.winner === 'draw') {
      scores.draw++;
      els.status.textContent = "It's a draw!";
      els.board.classList.add('draw-anim');
      setTimeout(() => els.board.classList.remove('draw-anim'), 700);
      showOverlay('🤝', 'Draw!', 'A perfect match — neither side wins.');
    } else if (result.winner === playerSymbol) {
      scores.player++;
      highlightWin(result.line);
      els.status.textContent = 'You win!';
      els.board.classList.add('shake');
      setTimeout(() => els.board.classList.remove('shake'), 500);
      showOverlay('🎉', 'Victory!', 'You outsmarted the AI — incredible!');
    } else {
      scores.ai++;
      highlightWin(result.line);
      els.status.textContent = 'AI wins!';
      showOverlay('🤖', 'AI Wins', 'The minimax engine never loses. Try again!');
    }
    updateScores();
  }

  function makeMove(index) {
    if (gameOver || board[index] !== null) return;
    board[index] = currentPlayer;
    renderBoard();

    const result = checkWinner(board);
    if (result) {
      endGame(result);
      return;
    }

    if (currentPlayer === playerSymbol) {
      currentPlayer = aiSymbol;
      els.status.textContent = 'AI is thinking...';
      els.cells.forEach((c) => (c.disabled = true));
      setTimeout(() => {
        const move = getBestMove();
        if (move !== -1) {
          board[move] = aiSymbol;
          renderBoard();
          const aiResult = checkWinner(board);
          if (aiResult) {
            endGame(aiResult);
          } else {
            currentPlayer = playerSymbol;
            els.status.textContent = 'Your turn';
            els.cells.forEach((c, i) => { if (!board[i]) c.disabled = false; });
          }
        }
      }, 400);
    }
  }

  function resetRound() {
    board = Array(9).fill(null);
    gameOver = false;
    currentPlayer = 'X';
    els.board.className = 'board';
    hideOverlay();
    renderBoard();

    if (playerSymbol === 'O') {
      els.status.textContent = 'AI goes first...';
      els.cells.forEach((c) => (c.disabled = true));
      setTimeout(() => {
        const move = getBestMove();
        board[move] = aiSymbol;
        currentPlayer = playerSymbol;
        renderBoard();
        els.status.textContent = 'Your turn';
        els.cells.forEach((c, i) => { if (!board[i]) c.disabled = false; });
      }, 500);
    } else {
      els.status.textContent = 'Your turn';
    }
  }

  function startGame() {
    aiSymbol = playerSymbol === 'X' ? 'O' : 'X';
    els.setup.classList.add('hidden');
    els.gameArea.classList.remove('hidden');
    resetRound();
  }

  els.cells.forEach((cell) => {
    cell.addEventListener('click', () => {
      if (currentPlayer === playerSymbol && !gameOver) makeMove(parseInt(cell.dataset.index, 10));
    });
  });

  els.startGame.addEventListener('click', startGame);
  els.newRound.addEventListener('click', resetRound);
  els.overlayBtn.addEventListener('click', resetRound);
  els.resetScores.addEventListener('click', () => {
    scores = { player: 0, ai: 0, draw: 0 };
    updateScores();
    resetRound();
  });
  els.changeSide.addEventListener('click', () => {
    els.gameArea.classList.add('hidden');
    els.setup.classList.remove('hidden');
    hideOverlay();
  });
})();
