// webroot/App.tsx
import React, { useState, useEffect } from 'react';
import { generateDailyLevel, Point } from './utils';
import './App.css';

const GRID_SIZE = 8;

export const App = () => {
  const [grid, setGrid] = useState<number[][]>([]);
  const [player, setPlayer] = useState<Point>({ x: 0, y: 0 });
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [seedDate, setSeedDate] = useState('');

  // Initialize Game on Mount
  useEffect(() => {
    // Get date in YYYY-MM-DD format (Local time is fine for simplicity)
    const today = new Date().toLocaleDateString('en-CA'); 
    setSeedDate(today);
    
    // Generate the daily level
    const { grid: newGrid } = generateDailyLevel(today, GRID_SIZE);
    setGrid(newGrid);
  }, []);

  // Movement Logic
  const handleMove = (dx: number, dy: number) => {
    if (won) return;

    const newX = player.x + dx;
    const newY = player.y + dy;

    // Check Boundaries
    if (newX >= 0 && newX < GRID_SIZE && newY >= 0 && newY < GRID_SIZE) {
      // Check Wall
      if (grid[newY][newX] === 0) { 
        setPlayer({ x: newX, y: newY });
        setMoves((m) => m + 1);
        
        // Check Win
        if (newX === GRID_SIZE - 1 && newY === GRID_SIZE - 1) {
          setWon(true);
        }
      }
    }
  };

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.key) {
        case 'ArrowUp': case 'w': handleMove(0, -1); break;
        case 'ArrowDown': case 's': handleMove(0, 1); break;
        case 'ArrowLeft': case 'a': handleMove(-1, 0); break;
        case 'ArrowRight': case 'd': handleMove(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [player, won, grid]);

  // Copy Result to Clipboard
  const shareResult = () => {
    const text = `🧩 Gridlock Daily ${seedDate}\n⚡ Moves: ${moves}\n✅ Status: Solved\n\nPlay on Reddit!`;
    navigator.clipboard.writeText(text).then(() => {
      alert("Result copied! Paste it in the comments.");
    });
  };

  if (grid.length === 0) return <div className="game-container">Loading Grid...</div>;

  return (
    <div className="game-container">
      <div className="header">
        <h1>Gridlock Daily</h1>
        <div className="meta-info">
          <span>📅 {seedDate}</span>
          <span>👟 {moves} Moves</span>
        </div>
      </div>

      <div 
        className="grid-board" 
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
      >
        {grid.map((row, y) => (
          row.map((cell, x) => {
            const isPlayer = x === player.x && y === player.y;
            const isEnd = x === GRID_SIZE - 1 && y === GRID_SIZE - 1;
            const isStart = x === 0 && y === 0;
            
            let classes = "cell";
            if (cell === 1) classes += " wall";
            if (isStart) classes += " start";
            if (isEnd) classes += " end";
            if (isPlayer) classes += " player";

            return (
              <div 
                key={`${x}-${y}`} 
                className={classes}
                // Tap adjacent cells to move (Quality of Life)
                onClick={() => {
                   const dx = x - player.x;
                   const dy = y - player.y;
                   if (Math.abs(dx) + Math.abs(dy) === 1) handleMove(dx, dy);
                }}
              />
            );
          })
        ))}
      </div>

      <div className="controls-area">
        {won ? (
          <div className="win-card">
            <h2>SYSTEM HACKED</h2>
            <button className="btn-primary" onClick={shareResult}>
              Share Result 📋
            </button>
          </div>
        ) : (
          <div className="d-pad">
            <div />
            <button className="d-btn" onPointerDown={() => handleMove(0, -1)}>▲</button>
            <div />
            <button className="d-btn" onPointerDown={() => handleMove(-1, 0)}>◀</button>
            <button className="d-btn" onPointerDown={() => handleMove(0, 1)}>▼</button>
            <button className="d-btn" onPointerDown={() => handleMove(1, 0)}>▶</button>
          </div>
        )}
      </div>
    </div>
  );
};