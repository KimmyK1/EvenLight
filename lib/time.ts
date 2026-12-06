// Only call from event handlers, effects and timers, never during render.
export const now = () => performance.now();