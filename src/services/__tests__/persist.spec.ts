import { describe, it, expect, beforeEach } from 'vitest';
import { save, load } from '@/services/persist';

beforeEach(() => {
  // @ts-ignore
  global.localStorage?.clear?.();
});

describe('persist service', () => {
  it('round-trips settings and content', () => {
    save({ settings: { marginMm: 20, fontSizePt: 14 } as any, content: 'hello' });
    const data = load();
    expect(data).not.toBeNull();
    expect(data!.content).toBe('hello');
    expect((data!.settings as any).marginMm).toBe(20);
  });

  it('handles bad data gracefully', () => {
    // @ts-ignore
    global.localStorage.setItem('md-print:settings-v1', '{bad json');
    const data = load();
    expect(data).toBeNull();
  });
});

