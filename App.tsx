
import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import Layout from './components/Layout';
import MapView from './components/MapView';
import ExerciseCard from './components/ExerciseCard';
import Gymnasium from './components/Gymnasium';
import DictionaryView from './components/DictionaryView';
import { UserStats, Level, PracticeTopic, ExerciseType, Exercise } from './types';
import { INITIAL_USER_STATS, LEVELS, REGIONS, PRACTICE_TOPICS } from './constants';
import { getGrammarExplanation, generateDynamicExercises, generateTrainingDrill } from './geminiService';

const App: React.FC = () => {
  const [view, setView] = useState('dashboard');
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('latinmaster_stats_v3');
    return saved ? JSON.parse(saved) : INITIAL_USER_STATS;
  });
  const [currentLevel, setCurrentLevel] = useState<Level | null>(null);
  const [currentPracticeTopic, setCurrentPracticeTopic] = useState<PracticeTopic | null>(null);
  const [activeExercises, setActiveExercises] = useState<Exercise[]>([]);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [levelScore, setLevelScore] = useState(0);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [blockingMessage, setBlockingMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('latinmaster_stats_v3', JSON.stringify(userStats));
  }, [userStats]);

  const handleStartLevel = async (levelId: number) => {
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return;

    // Verificar requisitos de entrenamiento
    if (level.requiredTrainingTopic) {
      const points = userStats.trainingPoints[level.requiredTrainingTopic] || 0;
      if (points < (level.requiredTrainingPoints || 0)) {
        const topic = PRACTICE_TOPICS.find(t => t.id === level.requiredTrainingTopic);
        setBlockingMessage(`¡Alto ahí, recluta! Necesitas al menos ${level.requiredTrainingPoints} TP en ${topic?.title} para afrontar esta misión. Ve al Gymnasium.`);
        return;
      }
    }

    if (userStats.lives <= 0) {
      alert("¡Tus vidas están agotadas! Medita para recuperarlas.");
      return;
    }

    setIsLoading(true);
    setView('loading');
    setBlockingMessage(null);
    
    const dynamicEx = await generateDynamicExercises(level.topic || level.title, level.id);
    setActiveExercises(dynamicEx.length > 0 ? dynamicEx : level.exercises);
    
    setCurrentLevel(level);
    setCurrentPracticeTopic(null);
    setExerciseIndex(0);
    setLevelScore(0);
    setIsLoading(false);
    setView('game');
  };

  const handleStartTraining = async (topic: PracticeTopic) => {
    setIsLoading(true);
    setView('loading');
    const drills = await generateTrainingDrill(topic.id, userStats.level);
    setActiveExercises(drills);
    setCurrentLevel(null);
    setCurrentPracticeTopic(topic);
    setExerciseIndex(0);
    setLevelScore(0);
    setIsLoading(false);
    setView('game');
  };

  const handleStartTrainingByTopicId = (topicId: string) => {
    const topic = PRACTICE_TOPICS.find(t => t.id === topicId);
    if (topic) {
      handleStartTraining(topic);
    }
  };

  const handleExerciseAnswer = (correct: boolean) => {
    const updatedScore = correct ? levelScore + 1 : levelScore;
    
    if (!correct && currentLevel) {
      setUserStats(prev => ({ ...prev, lives: Math.max(0, prev.lives - 1) }));
    }

    if (exerciseIndex < activeExercises.length - 1) {
      setLevelScore(updatedScore);
      setExerciseIndex(prev => prev + 1);
    } else {
      finishSession(updatedScore);
    }
  };

  const finishSession = (finalScore: number) => {
    if (currentLevel) {
      const isWin = finalScore >= currentLevel.requiredScore;
      if (isWin) {
        setUserStats(prev => {
          const newCompleted = { ...prev.completedLevels, [currentLevel.id]: 3 };
          return { 
            ...prev, 
            completedLevels: newCompleted,
            xp: prev.xp + 100,
            streak: prev.streak + 1 
          };
        });
      }
      setView('results');
    } else if (currentPracticeTopic) {
      // Final de entrenamiento: ganar TP
      const earnedTP = Math.floor(finalScore * 5);
      setUserStats(prev => ({
        ...prev,
        xp: prev.xp + earnedTP * 2,
        trainingPoints: {
          ...prev.trainingPoints,
          [currentPracticeTopic.id]: (prev.trainingPoints[currentPracticeTopic.id] || 0) + earnedTP
        }
      }));
      setView('dashboard');
      alert(`Entrenamiento finalizado. Has ganado ${earnedTP} TP en ${currentPracticeTopic.title}.`);
    }
  };

  const renderView = () => {
    switch (view) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center py-32 space-y-8">
            <div className="w-24 h-24 border-8 border-[#D4AF37] border-t-transparent rounded-full animate-spin"></div>
            <h2 className="text-2xl font-cinzel text-[#8B0000] animate-pulse">Inscribiendo Pergaminos...</h2>
          </div>
        );

      case 'dashboard':
        return (
          <div className="space-y-10 animate-fade-in">
            {blockingMessage && (
              <div className="bg-red-50 border-4 border-red-800 p-8 rounded-3xl text-red-900 font-cinzel text-center animate-shake">
                <p className="text-2xl mb-4">⚠️ ACCESO DENEGADO</p>
                <p className="text-sm opacity-80 mb-6">{blockingMessage}</p>
                <button onClick={() => setView('gymnasium')} className="bg-red-800 text-white px-8 py-3 rounded-full hover:bg-red-900 transition-all text-xs tracking-widest">Ir al Gymnasium</button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 bg-white p-10 rounded-3xl shadow-2xl border-l-[12px] border-[#8B0000] marble-bg relative">
                <h2 className="text-4xl font-cinzel text-[#8B0000] mb-6">Ave, Discípulo!</h2>
                <div className="flex flex-wrap gap-4">
                  <button onClick={() => setView('map')} className="roman-red text-white font-cinzel px-10 py-4 rounded-full hover:bg-red-900 shadow-xl transition-all">Mapa de Campaña</button>
                  <button onClick={() => setView('gymnasium')} className="bg-white border-4 border-[#D4AF37] text-[#D4AF37] font-cinzel px-10 py-4 rounded-full hover:bg-amber-50 shadow-xl transition-all">Gimnasio de Entrenamiento</button>
                </div>
              </div>
              <div className="bg-[#8B0000] text-white p-10 rounded-3xl shadow-2xl flex flex-col items-center justify-center text-center border-4 border-[#D4AF37]">
                <p className="text-5xl font-cinzel mb-2">{userStats.xp}</p>
                <p className="text-sm opacity-80 font-lora">Puntos de Gloria</p>
              </div>
            </div>
          </div>
        );

      case 'map':
        return <MapView userStats={userStats} onSelectLevel={handleStartLevel} />;

      case 'gymnasium':
        return <Gymnasium onSelectTopic={handleStartTraining} trainingPoints={userStats.trainingPoints} />;

      case 'dictionary':
        return <DictionaryView wordMastery={userStats.masteredWords} onStartTraining={handleStartTrainingByTopicId} />;

      case 'game':
        const currentEx = activeExercises[exerciseIndex];
        return (
          <div className="max-w-4xl mx-auto space-y-8 py-10 animate-fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-3xl border shadow-sm">
              <button onClick={() => setView('dashboard')} className="text-xs font-bold text-stone-400 font-cinzel">Abandonar</button>
              <div className="flex-grow mx-10">
                <div className="h-4 bg-stone-100 rounded-full overflow-hidden border">
                  <div className="h-full bg-red-800 transition-all" style={{ width: `${((exerciseIndex + 1) / activeExercises.length) * 100}%` }}></div>
                </div>
              </div>
              <div className="text-red-800 font-bold">❤️ {userStats.lives}</div>
            </div>
            <ExerciseCard exercise={currentEx} onAnswer={handleExerciseAnswer} />
          </div>
        );

      case 'results':
        return (
          <div className="max-w-2xl mx-auto text-center py-20 animate-fade-in">
            <h2 className="text-6xl font-cinzel text-[#8B0000] mb-8">FIN DE MISIÓN</h2>
            <p className="text-2xl font-lora mb-12">Has demostrado valentía intelectual.</p>
            <button onClick={() => setView('map')} className="roman-red text-white px-12 py-5 rounded-full font-cinzel text-lg shadow-2xl">Volver al Mapa</button>
          </div>
        );

      default:
        return <div>View not found</div>;
    }
  };

  return (
    <Layout userStats={userStats} onNavigate={setView} activeView={view}>
      {renderView()}
    </Layout>
  );
};

export default App;
