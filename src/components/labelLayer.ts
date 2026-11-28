import { createContext, type RefObject } from 'react';

/**
 * 3D labels (drei <Html>) are put in a DOM layer the viewer owns, instead of R3F's own container.
 * Unmounting them from R3F's container sometimes threw "removeChild" errors.
 */
export const LabelLayer = createContext<RefObject<HTMLDivElement | null> | null>(null);
