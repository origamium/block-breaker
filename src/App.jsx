import { useRef } from 'react';
import { useGameLoop } from './useGameLoop';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './constants';
import './App.css';

export default function App() {
  const canvasRef = useRef(null);
  useGameLoop(canvasRef);

  return (
    <div className="app">
      <h1 className="title">BLOCK BREAKER</h1>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="game-canvas"
        tabIndex={0}
      />
      <p className="controls-hint">
        ← → / A D &nbsp;·&nbsp; Move &nbsp;|&nbsp; Space &nbsp;·&nbsp; Launch &nbsp;|&nbsp; R &nbsp;·&nbsp; Restart
      </p>
    </div>
  );
}
