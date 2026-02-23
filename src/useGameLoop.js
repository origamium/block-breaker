import { useEffect, useRef, useCallback } from 'react';
import { createInitialState, tick } from './gameLogic';
import { render } from './renderer';

export function useGameLoop(canvasRef) {
  const stateRef = useRef(createInitialState());
  const keysRef = useRef({});
  const rafRef = useRef(null);

  const resetGame = useCallback(() => {
    stateRef.current = createInitialState();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true;

      // Prevent page scroll on arrow keys / space
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }

      const state = stateRef.current;

      // Space: launch ball
      if (e.key === ' ' && state.phase === 'idle') {
        stateRef.current = { ...state, phase: 'playing' };
      }

      // R: restart
      if ((e.key === 'r' || e.key === 'R') && (state.phase === 'won' || state.phase === 'lost')) {
        stateRef.current = createInitialState();
      }
    };

    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const loop = () => {
      stateRef.current = tick(stateRef.current, keysRef.current);
      render(ctx, stateRef.current, canvas);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [canvasRef]);

  return { resetGame };
}
