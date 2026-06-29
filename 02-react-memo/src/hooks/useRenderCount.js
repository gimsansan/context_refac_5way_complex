import { useRef, useEffect } from 'react';

export function useRenderCount(componentName) {
  const count = useRef(0);
  count.current += 1;

  useEffect(() => {
    console.log(`[Render] ${componentName}: #${count.current}`);
  });

  return count.current;
}
