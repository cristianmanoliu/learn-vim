import { describe, it, expect } from 'vitest';
import { isKeyAllowed } from './keygate.js';

const allowed = ['h', 'j', 'k', 'l'];
const ev = (over) => ({ key: 'x', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...over });

describe('isKeyAllowed', () => {
  it('allows listed motion keys', () => {
    expect(isKeyAllowed(ev({ key: 'h' }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'l' }), allowed)).toBe(true);
  });
  it('blocks unlisted printable keys', () => {
    expect(isKeyAllowed(ev({ key: 'c' }), allowed)).toBe(false);
    expect(isKeyAllowed(ev({ key: 'x' }), allowed)).toBe(false);
    expect(isKeyAllowed(ev({ key: 'i' }), allowed)).toBe(false);
  });
  it('blocks arrow keys even though they are navigation', () => {
    expect(isKeyAllowed(ev({ key: 'ArrowLeft' }), allowed)).toBe(false);
  });
  it('always allows Escape and Enter (control keys)', () => {
    expect(isKeyAllowed(ev({ key: 'Escape' }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'Enter' }), allowed)).toBe(true);
  });
  it('allows anything with a non-shift modifier (browser shortcuts)', () => {
    expect(isKeyAllowed(ev({ key: 'r', metaKey: true }), allowed)).toBe(true);
    expect(isKeyAllowed(ev({ key: 'c', ctrlKey: true }), allowed)).toBe(true);
  });
  it('matches case-sensitively: w and W are different vim motions', () => {
    // Listing 'w' must NOT permit 'W' — word vs WORD are distinct lessons.
    expect(isKeyAllowed(ev({ key: 'H', shiftKey: true }), allowed)).toBe(false);
    expect(isKeyAllowed(ev({ key: 'W', shiftKey: true }), ['w'])).toBe(false);
    expect(isKeyAllowed(ev({ key: 'w' }), ['w'])).toBe(true);
  });
  it('allows an uppercase key when it is explicitly listed', () => {
    expect(isKeyAllowed(ev({ key: 'W', shiftKey: true }), ['W', 'B', 'E'])).toBe(true);
    expect(isKeyAllowed(ev({ key: 'w' }), ['W', 'B', 'E'])).toBe(false);
  });
  it('gates shifted punctuation used as motions', () => {
    expect(isKeyAllowed(ev({ key: '$', shiftKey: true }), ['0', '^', '$'])).toBe(true);
    expect(isKeyAllowed(ev({ key: '$', shiftKey: true }), ['w'])).toBe(false);
  });
});
