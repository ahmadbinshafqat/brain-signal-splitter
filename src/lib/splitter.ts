import type { DialogueSegment } from '../types';

const SPEAKER_PREFIX_RE = /^\s*(?:\[?([A-Z][A-Za-z0-9 ._-]{0,30})\]?\s*(?::|-|—)|([A-Z]{1,4})\s*:\s*)(.+)$/;
const FILLER_RE = /\b(um+|uh+|erm|like|you know|i mean)\b/gi;
const TIME_RE = /\[?\b\d{1,2}:\d{2}(?::\d{2})?\b\]?/g;
const SENTENCE_BOUNDARY_RE = /(?<=[.!?])\s+(?=(?:I|You|We|They|He|She|So|Well|Okay|Yeah|No|Right|And|But|Then)\b)/g;
const RESPONSE_CUE_RE = /^(yeah|yes|no|okay|ok|right|sure|exactly|thanks|thank you|well|so|but|and)\b/i;

function normalizeInput(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(TIME_RE, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function cleanLine(line: string): string {
  return line.replace(FILLER_RE, '').replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
}

function makeId(index: number): string {
  return `segment-${index + 1}`;
}

function hasExplicitSpeakerLines(lines: string[]): boolean {
  return lines.some((line) => SPEAKER_PREFIX_RE.test(line));
}

function splitExplicit(lines: string[]): DialogueSegment[] {
  const segments: DialogueSegment[] = [];

  for (const line of lines) {
    const match = line.match(SPEAKER_PREFIX_RE);
    if (match) {
      const speaker = (match[1] || match[2] || 'Speaker').trim();
      const text = cleanLine(match[3] || '');
      if (!text) continue;
      const previous = segments[segments.length - 1];
      if (previous && previous.speaker.toLowerCase() === speaker.toLowerCase()) {
        previous.text = `${previous.text} ${text}`.trim();
      } else {
        segments.push({ id: makeId(segments.length), speaker, text });
      }
    } else {
      const text = cleanLine(line);
      if (!text) continue;
      const previous = segments[segments.length - 1];
      if (previous) previous.text = `${previous.text} ${text}`.trim();
      else segments.push({ id: makeId(segments.length), speaker: 'Speaker 1', text });
    }
  }

  return reindex(segments);
}

function splitImplicit(text: string): DialogueSegment[] {
  const paragraphPieces = text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part) => part.split(SENTENCE_BOUNDARY_RE).map((piece) => piece.trim()).filter(Boolean));

  const pieces = paragraphPieces.length > 1 ? paragraphPieces : chunkLongText(text);
  const segments: DialogueSegment[] = [];
  let speakerIndex = 0;

  pieces.forEach((piece, index) => {
    const cleaned = cleanLine(piece);
    if (!cleaned) return;

    const previous = segments[segments.length - 1];
    const shouldSwitch =
      index === 0 ||
      RESPONSE_CUE_RE.test(cleaned) ||
      cleaned.endsWith('?') ||
      (previous ? previous.text.endsWith('?') : false) ||
      cleaned.length < 95;

    if (index > 0 && shouldSwitch) speakerIndex = 1 - speakerIndex;

    if (previous && previous.speaker === `Speaker ${speakerIndex + 1}` && cleaned.length < 180 && !RESPONSE_CUE_RE.test(cleaned)) {
      previous.text = `${previous.text} ${cleaned}`.trim();
    } else {
      segments.push({ id: makeId(segments.length), speaker: `Speaker ${speakerIndex + 1}`, text: cleaned });
    }
  });

  return reindex(segments);
}

function chunkLongText(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
  if (sentences.length > 1) return sentences;

  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 22) {
    chunks.push(words.slice(i, i + 22).join(' '));
  }
  return chunks;
}

function reindex(segments: DialogueSegment[]): DialogueSegment[] {
  return segments.map((segment, index) => ({ ...segment, id: makeId(index) }));
}

export function splitTranscript(rawText: string): DialogueSegment[] {
  const normalized = normalizeInput(rawText);
  if (!normalized) return [];

  const lines = normalized.split('\n').map((line) => line.trim()).filter(Boolean);
  const segments = hasExplicitSpeakerLines(lines) ? splitExplicit(lines) : splitImplicit(normalized);
  return segments.filter((segment) => segment.text.trim().length > 0);
}

export function formatSegments(segments: DialogueSegment[]): string {
  return segments.map((segment) => `${segment.speaker}: ${segment.text.trim()}`).join('\n\n');
}
