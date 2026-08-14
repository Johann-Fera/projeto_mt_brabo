import React, { useRef, useEffect, useState } from 'react';
import './App.css';
import logo from './logo.svg';
import './App.css';

function App() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = 480;
    canvas.height = 640;

    // ===== CONFIG =====
    const PLAYER_WIDTH = 40;
    const PLAYER_HEIGHT = 20;
    const BULLET_SPEED = 8;
    const ALIEN_ROWS = 5;
    const ALIEN_COLS = 8;
    const ALIEN_WIDTH = 30;
    const ALIEN_HEIGHT = 22;
    const ALIEN_PADDING = 12;

    // ===== STATE =====
    let player = {
      x: canvas.width / 2 - PLAYER_WIDTH / 2,
      y: canvas.height - 50,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      speed: 6,
    };

    let bullets = [];
    let aliens = [];
    let alienDirection = 1;
    let alienSpeed = 1;
    let keys = {};
    let animationId;
    let canShoot = true;
    let currentScore = 0;
    let currentLives = 3;
    let isGameOver = false;

    // Criar invasores
    function createAliens() {
      aliens = [];
      for (let row = 0; row < ALIEN_ROWS; row++) {
        for (let col = 0; col < ALIEN_COLS; col++) {
          aliens.push({
            x: 50 + col * (ALIEN_WIDTH + ALIEN_PADDING),
            y: 60 + row * (ALIEN_HEIGHT + ALIEN_PADDING),
            width: ALIEN_WIDTH,
            height: ALIEN_HEIGHT,
            alive: true,
          });
        }
      }
    }

    createAliens();

    // ===== CONTROLES =====
    const handleKeyDown = (e) => {
      keys[e.key] = true;
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (canShoot && !isGameOver && started) {
          bullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 12,
          });
          canShoot = false;
          setTimeout(() => (canShoot = true), 250);
        }
      }
    };

    const handleKeyUp = (e) => {
      keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // ===== UPDATE =====
    function update() {
      if (isGameOver || !started) return;

      // Movimento do jogador
      if (keys['ArrowLeft'] && player.x > 10) {
        player.x -= player.speed;
      }
      if (keys['ArrowRight'] && player.x < canvas.width - player.width - 10) {
        player.x += player.speed;
      }

      // Tiros
      bullets = bullets.filter((b) => {
        b.y -= BULLET_SPEED;
        return b.y > 0;
      });

      // Movimento dos aliens
      let hitEdge = false;
      aliens.forEach((alien) => {
        if (!alien.alive) return;
        alien.x += alienSpeed * alienDirection;
        if (alien.x <= 10 || alien.x + alien.width >= canvas.width - 10) {
          hitEdge = true;
        }
      });

      if (hitEdge) {
        alienDirection *= -1;
        aliens.forEach((a) => {
          if (a.alive) a.y += 18;
        });
        // Aumenta um pouco a velocidade
        alienSpeed = Math.min(alienSpeed + 0.08, 3.5);
      }

      // Colisão tiro x alien
      bullets.forEach((bullet, bIndex) => {
        aliens.forEach((alien) => {
          if (
            alien.alive &&
            bullet.x < alien.x + alien.width &&
            bullet.x + bullet.width > alien.x &&
            bullet.y < alien.y + alien.height &&
            bullet.y + bullet.height > alien.y
          ) {
            alien.alive = false;
            bullets.splice(bIndex, 1);
            currentScore += 10;
            setScore(currentScore);
          }
        });
      });

      // Verifica se alien chegou no fundo
      aliens.forEach((alien) => {
        if (alien.alive && alien.y + alien.height >= player.y) {
          currentLives = 0;
          setLives(0);
          isGameOver = true;
          setGameOver(true);
        }
      });

      // Verifica se matou todos
      if (aliens.every((a) => !a.alive)) {
        createAliens();
        alienSpeed = 1;
        alienDirection = 1;
      }
    }

    // ===== DRAW =====
    function draw() {
      // Fundo
      ctx.fillStyle = '#0a0a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Estrelas simples
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        ctx.fillRect(
          (i * 37) % canvas.width,
          (i * 53 + Date.now() * 0.02) % canvas.height,
          1.5,
          1.5
        );
      }

      // Jogador (nave)
      ctx.fillStyle = '#00ff9f';
      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y);
      ctx.lineTo(player.x, player.y + player.height);
      ctx.lineTo(player.x + player.width, player.y + player.height);
      ctx.closePath();
      ctx.fill();

      // Tiros
      ctx.fillStyle = '#ff3c6a';
      bullets.forEach((b) => {
        ctx.fillRect(b.x, b.y, b.width, b.height);
      });

      // Aliens
      aliens.forEach((alien) => {
        if (!alien.alive) return;
        ctx.fillStyle = '#ff6b6b';
        // Corpo
        ctx.fillRect(alien.x, alien.y + 6, alien.width, alien.height - 8);
        // Cabeça
        ctx.fillRect(alien.x + 4, alien.y, alien.width - 8, 10);
        // Olhos
        ctx.fillStyle = '#0a0a1a';
        ctx.fillRect(alien.x + 7, alien.y + 3, 5, 5);
        ctx.fillRect(alien.x + alien.width - 12, alien.y + 3, 5, 5);
      });

      // HUD
      ctx.fillStyle = '#ffffff';
      ctx.font = '18px "Courier New", monospace';
      ctx.fillText(`SCORE: ${currentScore}`, 15, 30);
      ctx.fillText(`VIDAS: ${currentLives}`, canvas.width - 110, 30);

      if (!started) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00ff9f';
        ctx.font = '28px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SPACE INVADERS', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '16px "Courier New", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Pressione ESPAÇO para começar', canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('← → mover  |  ESPAÇO atirar', canvas.width / 2, canvas.height / 2 + 40);
        ctx.textAlign = 'left';
      }

      if (isGameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ff3c6a';
        ctx.font = '36px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = '18px "Courier New", monospace';
        ctx.fillText(`Score final: ${currentScore}`, canvas.width / 2, canvas.height / 2 + 20);
        ctx.fillText('Recarregue a página pra jogar de novo', canvas.width / 2, canvas.height / 2 + 55);
        ctx.textAlign = 'left';
      }
    }

    // ===== LOOP =====
    function gameLoop() {
      update();
      draw();
      animationId = requestAnimationFrame(gameLoop);
    }

    gameLoop();

    // Começar o jogo
    const startHandler = (e) => {
      if ((e.key === ' ' || e.key === 'Spacebar') && !started) {
        setStarted(true);
      }
    };
    window.addEventListener('keydown', startHandler);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('keydown', startHandler);
    };
  }, [started]);

  return (
    <div className="App">
      <header className="App-header" style={{ backgroundColor: '#050510', minHeight: '100vh', padding: 0 }}>
        <h1 style={{ color: '#00ff9f', fontFamily: 'Courier New, monospace', margin: '20px 0 10px' }}>
          SPACE INVADERS
        </h1>
        <canvas
          ref={canvasRef}
          style={{
            border: '3px solid #00ff9f',
            borderRadius: '8px',
            boxShadow: '0 0 30px rgba(0, 255, 159, 0.3)',
            background: '#0a0a1a',
          }}
        />
        <p style={{ color: '#aaa', fontSize: '14px', marginTop: '15px', fontFamily: 'monospace' }}>
          ← → mover | ESPAÇO atirar
        </p>
      </header>
    </div>
  );
}

export default App;