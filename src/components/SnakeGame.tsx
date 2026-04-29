import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Point, Direction, GameState } from '../types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';

const SnakeGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    food: { x: 5, y: 5 },
    direction: Direction.UP,
    score: 0,
    isGameOver: false,
    isPaused: true,
    highScore: parseInt(localStorage.getItem('snakeHighScore') || '0', 10),
  });

  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const generateFood = useCallback((snake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setGameState(prev => ({
      ...prev,
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      food: { x: 5, y: 5 },
      direction: Direction.UP,
      score: 0,
      isGameOver: false,
      isPaused: false,
    }));
    setSpeed(INITIAL_SPEED);
  };

  const moveSnake = useCallback(() => {
    if (gameState.isPaused || gameState.isGameOver) return;

    setGameState(prev => {
      const head = prev.snake[0];
      const newHead = { ...head };

      switch (prev.direction) {
        case Direction.UP: newHead.y -= 1; break;
        case Direction.DOWN: newHead.y += 1; break;
        case Direction.LEFT: newHead.x -= 1; break;
        case Direction.RIGHT: newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prev.snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        if (prev.score > prev.highScore) {
          localStorage.setItem('snakeHighScore', prev.score.toString());
        }
        return { 
          ...prev, 
          isGameOver: true, 
          highScore: Math.max(prev.score, prev.highScore) 
        };
      }

      const newSnake = [newHead, ...prev.snake];
      let newFood = prev.food;
      let newScore = prev.score;

      // Check food
      if (newHead.x === prev.food.x && newHead.y === prev.food.y) {
        newFood = generateFood(newSnake);
        newScore += 10;
        setSpeed(s => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
      } else {
        newSnake.pop();
      }

      return { ...prev, snake: newSnake, food: newFood, score: newScore };
    });
  }, [gameState.isPaused, gameState.isGameOver, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (gameState.direction !== Direction.DOWN) setGameState(prev => ({ ...prev, direction: Direction.UP }));
          break;
        case 'ArrowDown':
          if (gameState.direction !== Direction.UP) setGameState(prev => ({ ...prev, direction: Direction.DOWN }));
          break;
        case 'ArrowLeft':
          if (gameState.direction !== Direction.RIGHT) setGameState(prev => ({ ...prev, direction: Direction.LEFT }));
          break;
        case 'ArrowRight':
          if (gameState.direction !== Direction.LEFT) setGameState(prev => ({ ...prev, direction: Direction.RIGHT }));
          break;
        case ' ': // Space to pause
          setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.direction]);

  useEffect(() => {
    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [moveSnake, speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Draw Food
    ctx.fillStyle = '#ff00ff';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.beginPath();
    ctx.arc(
      gameState.food.x * cellSize + cellSize / 2,
      gameState.food.y * cellSize + cellSize / 2,
      cellSize / 3,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Snake
    gameState.snake.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#00f3ff' : '#00aacc';
      ctx.shadowBlur = i === 0 ? 10 : 0;
      ctx.shadowColor = '#00f3ff';
      ctx.fillRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    });
    ctx.shadowBlur = 0;

  }, [gameState.snake, gameState.food]);

  return (
    <div className="flex flex-col items-center gap-6 p-4">
      <div className="flex w-full justify-between items-center max-w-[400px] mb-2 px-2">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest text-white/50">Score</span>
          <span className="text-2xl font-mono neon-text-cyan">{gameState.score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs uppercase tracking-widest text-white/50">High Score</span>
          <div className="flex items-center gap-2">
            <Trophy size={14} className="text-neon-pink" />
            <span className="text-2xl font-mono neon-text-pink">{gameState.highScore.toString().padStart(4, '0')}</span>
          </div>
        </div>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="border-2 border-neon-cyan/30 rounded-lg shadow-[0_0_20px_rgba(0,243,255,0.15)] bg-cyber-black"
        />
        
        <AnimatePresence>
          {(gameState.isPaused || gameState.isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-cyber-black/80 flex flex-col items-center justify-center rounded-lg backdrop-blur-sm"
            >
              <h2 className={`text-4xl font-bold uppercase tracking-tighter mb-4 ${gameState.isGameOver ? 'neon-text-pink' : 'neon-text-cyan'}`}>
                {gameState.isGameOver ? 'System Failure' : 'Paused'}
              </h2>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={gameState.isGameOver ? resetGame : () => setGameState(prev => ({ ...prev, isPaused: false }))}
                className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold uppercase tracking-widest transition-all ${
                  gameState.isGameOver 
                    ? 'bg-neon-pink text-black neon-glow-pink' 
                    : 'bg-neon-cyan text-black neon-glow-cyan'
                }`}
              >
                {gameState.isGameOver ? <RotateCcw size={20} /> : <Play size={20} />}
                {gameState.isGameOver ? 'Try Again' : 'Resume'}
              </motion.button>
              
              <div className="mt-8 text-white/40 text-xs uppercase tracking-widest flex items-center gap-4">
                <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1 rounded">Arrows</kbd> to Navigate</span>
                <span className="flex items-center gap-1"><kbd className="bg-white/10 px-1 rounded">Spacebar</kbd> to Pause</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {!gameState.isPaused && !gameState.isGameOver && (
        <button 
          onClick={() => setGameState(prev => ({ ...prev, isPaused: true }))}
          className="text-white/30 hover:text-white/60 transition-colors"
        >
          <Pause size={24} />
        </button>
      )}
    </div>
  );
};

export default SnakeGame;
