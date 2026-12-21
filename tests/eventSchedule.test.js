import { describe, expect, it } from 'vitest';
import {
  EVENT_SCHEDULE_HEADING,
  OFFICIAL_EVENT_SCHEDULE,
  SPECIAL_FUNCTIONS_SCHEDULE,
} from '../src/data/eventSchedule';

describe('DEXUS Official Event Timing & Venue Schedule', () => {
  it('uses the required heading', () => {
    expect(EVENT_SCHEDULE_HEADING).toBe('INTERCOLLEGIATE EVENT TIMING & VENUE');
  });

  it('defines Inaugural Function and Valedictory Function in exact order', () => {
    expect(SPECIAL_FUNCTIONS_SCHEDULE).toEqual([
      expect.objectContaining({
        id: 'inaugural',
        name: 'Inaugural Function',
        venue: 'C-Seminar Hall',
        time: '10:00 AM',
      }),
      expect.objectContaining({
        id: 'valedictory',
        name: 'Valedictory Function',
        venue: 'N-Seminar Hall',
        time: '3:00 PM',
      }),
    ]);
  });

  it('defines all seven official events in exact order with exact venues and timings', () => {
    expect(OFFICIAL_EVENT_SCHEDULE).toEqual([
      { id: 'python-clash', eventName: 'Python Clash', venue: 'UG Lab', time: '10:50 AM – 12:00 PM' },
      { id: 'pixel-perfect', eventName: 'Pixel Perfect', venue: 'UG Lab', time: '10:50 AM – 12:00 PM' },
      { id: 'human-vs-ai', eventName: 'Human vs AI', venue: 'C10', time: '10:50 AM – 12:00 PM' },
      { id: 'prompt-wars', eventName: 'Prompt Wars', venue: 'UG Lab', time: '2:00 PM – 3:00 PM' },
      { id: 'digital-detectives', eventName: 'Digital Detectives', venue: 'C-Block Seminar Hall', time: '11:00 AM' },
      { id: 'innovator-auction', eventName: 'Innovator Auction', venue: 'E-Lab', time: '10:50 AM – 1:00 PM' },
      { id: 'ai-director', eventName: 'AI Director', venue: 'C-Block Seminar Hall', time: '2:00 PM – 3:00 PM' },
    ]);
  });
});
