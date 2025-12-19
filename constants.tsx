
import { Level, Region, ExerciseType, LatinWord, UserStats, PracticeTopic } from './types';

export const CORE_VOCABULARY: LatinWord[] = [
  { id: 'v1', lemma: 'sum', translation: 'ser, estar', partOfSpeech: 'verb', conjugation: 0, exampleSentence: 'Ego sum via et veritas.', exampleTranslation: 'Yo soy el camino y la verdad.' },
  { id: 'v2', lemma: 'amare', translation: 'amar', partOfSpeech: 'verb', conjugation: 1, exampleSentence: 'Amo te, Roma.', exampleTranslation: 'Te amo, Roma.' },
  { id: 'v3', lemma: 'habere', translation: 'tener', partOfSpeech: 'verb', conjugation: 2, exampleSentence: 'Puer librum habet.', exampleTranslation: 'El niño tiene un libro.' },
  { id: 'v4', lemma: 'scribere', translation: 'escribir', partOfSpeech: 'verb', conjugation: 3, exampleSentence: 'Poeta carmina scribit.', exampleTranslation: 'El poeta escribe poemas.' },
  { id: 'v5', lemma: 'audire', translation: 'oír', partOfSpeech: 'verb', conjugation: 4, exampleSentence: 'Vocem domini audio.', exampleTranslation: 'Oigo la voz del señor.' },
  { id: 'v6', lemma: 'fero', translation: 'llevar, traer', partOfSpeech: 'verb', conjugation: 0, exampleSentence: 'Greci dona ferentes.', exampleTranslation: 'Los griegos que traen regalos.' },
  { id: 'n1', lemma: 'puella', translation: 'niña', partOfSpeech: 'noun', gender: 'f', declension: 1, exampleSentence: 'Puella pulchra est.', exampleTranslation: 'La niña es hermosa.' },
  { id: 'n5', lemma: 'dominus', translation: 'señor', partOfSpeech: 'noun', gender: 'm', declension: 2 },
  { id: 'n11', lemma: 'urbs', translation: 'ciudad', partOfSpeech: 'noun', gender: 'f', declension: 3 },
  { id: 'a1', lemma: 'bonus', translation: 'bueno', partOfSpeech: 'adjective' },
];

export const LEVELS: Level[] = [
  { 
    id: 1, 
    title: "Viae Primariae", 
    topic: "1ª Declinación: Nominativo y Vocativo", 
    region: "roma", 
    description: "El despertar en Roma.", 
    requiredScore: 4, 
    exercises: [],
    requiredTrainingTopic: '1st-declension',
    requiredTrainingPoints: 20
  },
  { 
    id: 2, 
    title: "Dominus et Servus", 
    topic: "2ª Declinación (-us): Sujeto y Objeto Directo", 
    region: "roma", 
    description: "Jerarquía romana.", 
    requiredScore: 4, 
    exercises: [],
    requiredTrainingTopic: '2nd-declension',
    requiredTrainingPoints: 20
  },
  { 
    id: 3, 
    title: "Verbum Sum", 
    topic: "Presente de Indicativo de 'Sum' y Atributo", 
    region: "roma", 
    description: "Identidad latina.", 
    requiredScore: 4, 
    exercises: [],
    requiredTrainingTopic: 'verb-present',
    requiredTrainingPoints: 30
  },
  // ... más niveles seguirían este patrón
];

export const REGIONS: Region[] = [
  { id: 'roma', name: 'Latium (Roma)', levels: [1, 2, 3], imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80', locked: false },
  { id: 'hispania', name: 'Baetica (Hispania)', levels: [6], imageUrl: 'https://images.unsplash.com/photo-1563297122-e304646067da?auto=format&fit=crop&w=800&q=80', locked: true },
];

export const PRACTICE_TOPICS: PracticeTopic[] = [
  { id: '1st-declension', title: '1ª Declinación', category: 'grammar', description: 'Nombres femeninos en -a.', icon: '📜' },
  { id: '2nd-declension', title: '2ª Declinación', category: 'grammar', description: 'Nombres masculinos y neutros.', icon: '🏛️' },
  { id: '3rd-declension', title: '3ª Declinación', category: 'grammar', description: 'Temas en consonante e i.', icon: '🏺' },
  { id: 'verb-present', title: 'Presente Activo', category: 'grammar', description: 'Las 4 conjugaciones.', icon: '⚔️' },
  { id: 'adjectives', title: 'Adjetivos', category: 'grammar', description: 'Concordancia y grados.', icon: '🎨' },
];

export const INITIAL_USER_STATS: UserStats = {
  xp: 0,
  level: 1,
  lives: 5,
  streak: 0,
  lastActive: new Date().toISOString(),
  masteredWords: {},
  unlockedRegions: ['roma'],
  completedLevels: {},
  medals: [],
  trainingPoints: {}
};
