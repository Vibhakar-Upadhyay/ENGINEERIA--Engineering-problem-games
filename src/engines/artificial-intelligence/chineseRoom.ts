export interface ChineseRoomTask {
  id: string;
  inputSymbols: string;
  ruleMatch: string;
  expectedOutput: string;
  distractors: string[];
  meaningRevealedAfter: string;
}

export const CHINESE_ROOM_TASKS: ChineseRoomTask[] = [
  {
    id: 'task-1',
    inputSymbols: '你好嗎？',
    ruleMatch: 'Rule R-14: When input ends in [嗎？] after [你好], emit [我很好，謝謝。]',
    expectedOutput: '我很好，謝謝。',
    distractors: ['今天下雨。', '請給我茶。'],
    meaningRevealedAfter: 'Greeting: "How are you?" → "I am well, thank you."',
  },
  {
    id: 'task-2',
    inputSymbols: '這是什麼顏色？ [藍]',
    ruleMatch: 'Rule R-27: Extract bracketed radical [藍] and substitute into template [這是___色。]',
    expectedOutput: '這是藍色。',
    distractors: ['這是紅色。', '明天見。'],
    meaningRevealedAfter: 'Question: "What color is this? [Blue]" → "This is blue."',
  },
  {
    id: 'task-3',
    inputSymbols: '二加三等於幾？',
    ruleMatch: 'Rule R-42: Lookup pair (二, 三) under operator [加] → emit token [五。]',
    expectedOutput: '五。',
    distractors: ['七。', '零。'],
    meaningRevealedAfter: 'Arithmetic: "What is two plus three?" → "Five."',
  },
];

export interface PhilosophicalStance {
  id: string;
  title: string;
  summary: string;
}

export const CHINESE_ROOM_POSITIONS: PhilosophicalStance[] = [
  {
    id: 'searle',
    title: "Searle's Biological Naturalism",
    summary:
      'Pure syntactic rule execution never produces intrinsic semantic understanding ("aboutness"). Passing a behavioral test proves Weak AI, not Strong AI.',
  },
  {
    id: 'systems',
    title: 'The Systems Reply (Functionalism)',
    summary:
      'The clerk inside does not understand Chinese, just as a single neuron does not — the *entire system* (clerk + rulebook + scratchpad) understands.',
  },
  {
    id: 'robot',
    title: 'The Robot / Grounding Reply',
    summary:
      'Attaching sensors, actuators, and causal interaction with the external world grounds symbols into real-world referents beyond pure lookup tables.',
  },
];
