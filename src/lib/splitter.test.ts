import { describe, expect, it } from 'vitest';
import { formatSegments, splitTranscript } from './splitter';

describe('splitTranscript', () => {
  it('preserves explicit speaker labels and formats output', () => {
    const segments = splitTranscript('Alex: Hello there\nJamie - Hi Alex');
    expect(segments).toHaveLength(2);
    expect(segments[0].speaker).toBe('Alex');
    expect(segments[1].speaker).toBe('Jamie');
    expect(formatSegments(segments)).toContain('Alex: Hello there');
  });

  it('creates speaker turns for unlabeled conversation text', () => {
    const segments = splitTranscript('Can you review this today? Yeah, I can do it after lunch. Great, thank you.');
    expect(segments.length).toBeGreaterThanOrEqual(2);
    expect(segments[0].speaker).toMatch(/Speaker/);
  });
});
