// The Feedback form's message (game/ui/feedback.ts): what the contact-form
// Worker emails to Kelbo. The Worker refuses a message over 5,000 characters.
import { describe, expect, it } from 'vitest';
import { feedbackMessage } from '../game/ui/feedback.ts';

describe('feedback message', () => {
  const details = ['Where: Home', 'Screen: 412×915 at 2.63x, touch', `Browser: ${'x'.repeat(200)}`, 'Settings: 3D on, voices on, text Larger, all lines', `Career: Defence, stage 4, 40 cases on the record (30 won, 5 partial, 5 lost)`];

  it('puts the kind and build first, the details if allowed, then the note', () => {
    const m = feedbackMessage('An idea', '  More judges, please.  ', '0.99.10.0', details);
    expect(m.split('\n').slice(0, 2)).toEqual(['Kind: An idea', 'Build: 0.99.10.0']);
    expect(m).toContain('Where: Home');
    expect(m.endsWith('\n\nMore judges, please.')).toBe(true);
  });

  it('sends no details when the player unticks the box', () => {
    expect(feedbackMessage('Something’s wrong', 'Stuck on the board.', '0.99.10.0', null)).toBe('Kind: Something’s wrong\nBuild: 0.99.10.0\n\nStuck on the board.');
  });

  it('stays under the Worker’s 5,000 characters with the longest note', () => {
    expect(feedbackMessage('Something I liked', 'y'.repeat(4000), '0.99.10.0', details).length).toBeLessThan(5000);
  });
});
