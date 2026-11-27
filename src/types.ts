export type DialogueSegment = {
  id: string;
  speaker: string;
  text: string;
};

export type Transcript = {
  id: string;
  rawText: string;
  processedText: string;
  createdAt: string;
  optionalSpeakerLabels: string[];
};
