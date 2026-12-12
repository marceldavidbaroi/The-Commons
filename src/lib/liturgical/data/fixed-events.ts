import type { FixedEvent } from '../types';
import { FIXED_EVENTS_Q1 } from './fixed-events-q1';
import { FIXED_EVENTS_Q2 } from './fixed-events-q2';
import { FIXED_EVENTS_Q3 } from './fixed-events-q3';
import { FIXED_EVENTS_Q4 } from './fixed-events-q4';

/**
 * Full General Roman Calendar fixed celebrations keyed by 'MM-DD'.
 */
export const FIXED_EVENTS: Record<string, FixedEvent | FixedEvent[]> = {
	...FIXED_EVENTS_Q1,
	...FIXED_EVENTS_Q2,
	...FIXED_EVENTS_Q3,
	...FIXED_EVENTS_Q4
};
