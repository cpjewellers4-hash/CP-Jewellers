import { useLayoutEffect, useEffect, useRef } from 'react';
import { gsap } from '../animations/gsapConfig';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Runs `setup` inside a gsap.context scoped to the returned ref and reverts
 * every tween / ScrollTrigger / SplitText on unmount or when deps change.
 */
export function useGsap(setup, deps = []) {
  const scope = useRef(null);
  useIsoLayoutEffect(() => {
    const ctx = gsap.context((self) => setup(scope.current, self), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return scope;
}
