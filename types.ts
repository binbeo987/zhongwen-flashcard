
export interface Flashcard {
  id: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  example: string;
  exampleMeaning: string;
  level: string;
}

export enum HSKLevel {
  HSK1 = 'HSK 1',
  HSK2 = 'HSK 2',
  HSK3 = 'HSK 3',
  HSK4 = 'HSK 4',
  HSK5 = 'HSK 5',
  HSK6 = 'HSK 6',
  CUSTOM = 'Tùy chỉnh'
}

export interface LearningState {
  currentLevel: HSKLevel | null;
  cards: Flashcard[];
  currentIndex: number;
  masteredCount: number;
}
