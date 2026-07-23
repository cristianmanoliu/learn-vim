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
  it('is case-insensitive against the allow-list', () => {
    expect(isKeyAllowed(ev({ key: 'H', shiftKey: true }), allowed)).toBe(true);
  });
});
