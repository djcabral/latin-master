
export enum ExerciseType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TEXT_ENTRY = 'TEXT_ENTRY',
  PARADIGM_COMPLETION = 'PARADIGM_COMPLETION',
  WORD_ORDER = 'WORD_ORDER',
  MORPHOLOGY_ID = 'MORPHOLOGY_ID'
}

export interface LatinWord {
  id: string;
  lemma: string;
  translation: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb' | 'conjunction' | 'preposition' | 'pronoun';
  gender?: 'm' | 'f' | 'n';
  declension?: number;
  conjugation?: number;
  forms?: Record<string, string>;
  exampleSentence?: string;
  exampleTranslation?: string;
  mastery?: number; // 0 to 100
}

export interface ParadigmData {
  rows: string[];
  cols: string[];
  correctAnswers: Record<string, string>;
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  latinContext?: string;
  paradigmData?: ParadigmData;
  wordOrderOptions?: string[]; // For syntax construction
}

export interface Level {
  id: number;
  title: string;
  region: string;
  description: string;
  exercises: Exercise[];
  requiredScore: number;
  topic: string; 
  requiredTrainingTopic?: string; // Tópico de entrenamiento necesario
  requiredTrainingPoints?: number; // Puntos de entrenamiento necesarios
}

export interface UserStats {
  xp: number;
  level: number;
  lives: number;
  streak: number;
  lastActive: string;
  masteredWords: Record<string, number>; 
  unlockedRegions: string[];
  completedLevels: Record<number, number>;
  medals: string[];
  trainingPoints: Record<string, number>; // Ej: { "noun-declension": 45, "verb-present": 12 }
}

export interface Region {
  id: string;
  name: string;
  levels: number[];
  imageUrl: string;
  locked: boolean;
}

export interface PracticeTopic {
  id: string;
  title: string;
  category: 'grammar' | 'vocabulary';
  description: string;
  icon: string;
}
