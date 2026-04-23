import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Trophy } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 50;

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const directionRef = useRef(direction);
  // Avoid double-turning back on yourself before a tick
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      isOccupied = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    return newFood!;
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
    setSpeed(INITIAL_SPEED);
  }, [generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling when playing
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) {
        if (e.key === 'Enter' || e.key === ' ') resetGame();
        return;
      }

      if (e.key === ' ') {
        setIsPaused((p) => !p);
        return;
      }

      const { x, y } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, resetGame]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check Wall Collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check Self Collision
        if (
          prevSnake.some(
            (segment) => segment.x === newHead.x && segment.y === newHead.y
          )
        ) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check Food Collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) setHighScore(nextScore);
            return nextScore;
          });
          setFood(generateFood(newSnake));
          setSpeed((s) => Math.max(MIN_SPEED, s - SPEED_INCREMENT));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, speed);
    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, generateFood, speed, highScore]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      {/* Score Header */}
      <div className="flex flex-row gap-8 items-center bg-white/5 backdrop-blur-md border border-white/10 px-6 py-3 rounded-full">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-cyan-400 font-bold tracking-widest">High Score</span>
          <span className="text-xl font-mono leading-none">{highScore}</span>
        </div>
        <div className="w-[1px] h-8 bg-white/10"></div>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-fuchsia-500 font-bold tracking-widest">Current Score</span>
          <span className="text-xl font-mono leading-none">{score}</span>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative group">
        <div 
          className="bg-[#000] border-4 border-white/5 rounded-3xl p-1 relative shadow-[0_0_50px_-15px_rgba(34,211,238,0.3)]"
          style={{ width: '400px', height: '400px' }}
        >
          <div className="w-full h-full relative rounded-[20px] bg-[#020202] gap-[2px] p-4" style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`, gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)` }}>
            {/* Draw Snake */}
            {snake.map((segment, index) => (
              <motion.div
                key={`${segment.x}-${segment.y}-${index}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: index === 0 ? 1 : 0.9, opacity: 1 }}
                className={cn(
                  "rounded-sm",
                  index === 0 ? "bg-cyan-400 shadow-[0_0_10px_#22d3ee] z-10" : "bg-cyan-400/80"
                )}
                style={{
                  gridColumnStart: segment.x + 1,
                  gridRowStart: segment.y + 1,
                }}
              />
            ))}
            
            {/* Draw Food */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [0.8, 1.2, 0.8] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="bg-fuchsia-500 rounded-full shadow-[0_0_15px_#d946ef] z-0"
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
              }}
            />
          </div>

          {/* Overlays */}
          {isPaused && !gameOver && score === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-[20px] backdrop-blur-[2px] z-20">
              <div className="text-center">
                <p className="text-cyan-400 text-xl font-bold mb-2">READY TO PLAY</p>
                <p className="text-white/40 text-sm">Press Space or Enter to Start</p>
              </div>
            </div>
          )}

          {isPaused && !gameOver && score > 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-[20px] backdrop-blur-[2px] z-20">
               <div className="text-center">
                <p className="text-cyan-400 text-2xl font-bold mb-2">PAUSED</p>
                <p className="text-white/40 text-sm">Press Space to Resume</p>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="mt-6 mx-auto flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-full transition-colors border border-white/10"
                >
                  <Play className="w-4 h-4" /> RESUME
                </button>
              </div>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-[20px] backdrop-blur-sm z-30">
              <p className="text-fuchsia-500 text-4xl font-bold mb-2">GAME OVER</p>
              <p className="text-white/60 text-lg mb-8">Final Score: <span className="text-white font-mono">{score}</span></p>
              
              <button 
                onClick={resetGame}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/20 px-8 py-3 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] font-bold tracking-tight"
              >
                <RotateCcw className="w-5 h-5" /> PLAY AGAIN
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="text-white/40 text-[10px] uppercase font-bold tracking-widest flex gap-4">
        <span>[W,A,S,D] or [ARROWS] = Move</span>
        <span>[SPACE] = Pause</span>
      </div>
    </div>
  );
}
