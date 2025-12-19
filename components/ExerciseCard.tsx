
import React, { useState, useEffect } from 'react';
import { Exercise, ExerciseType } from '../types';
import { getLatinTranslationHint } from '../geminiService';

interface ExerciseCardProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onAnswer }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [paradigmInputs, setParadigmInputs] = useState<Record<string, string>>({});
  const [syntaxOrder, setSyntaxOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [cellFeedback, setCellFeedback] = useState<Record<string, boolean>>({});
  const [hint, setHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);

  useEffect(() => {
    setFeedback(null);
    setTextInput('');
    setSelectedOption(null);
    setHint(null);
    setSyntaxOrder([]);
    
    if (exercise.type === ExerciseType.PARADIGM_COMPLETION && exercise.paradigmData) {
      const initial: Record<string, string> = {};
      exercise.paradigmData.rows.forEach(row => {
        exercise.paradigmData!.cols.forEach(col => {
          initial[`${row}_${col}`] = '';
        });
      });
      setParadigmInputs(initial);
      setCellFeedback({});
    }
  }, [exercise]);

  // Fix: Implemented handleGetHint to fetch hints using the Gemini API
  const handleGetHint = async () => {
    setLoadingHint(true);
    try {
      // Use the latin context if available, otherwise use a relevant part of the question
      const context = exercise.latinContext || exercise.question;
      const result = await getLatinTranslationHint(context);
      setHint(result);
    } catch (error) {
      console.error("Error fetching hint:", error);
    } finally {
      setLoadingHint(false);
    }
  };

  const normalize = (str: any) => {
    if (typeof str !== 'string') return "";
    return str.toLowerCase().trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").replace(/\s{2,}/g, " ");
  };

  const handleSubmit = () => {
    let isCorrect = false;

    if (exercise.type === ExerciseType.PARADIGM_COMPLETION && exercise.paradigmData) {
      const results: Record<string, boolean> = {};
      let allCorrect = true;
      Object.entries(exercise.paradigmData.correctAnswers).forEach(([key, correctVal]) => {
        const isCellCorrect = normalize(paradigmInputs[key]) === normalize(correctVal);
        results[key] = isCellCorrect;
        if (!isCellCorrect) allCorrect = false;
      });
      setCellFeedback(results);
      isCorrect = allCorrect;
    } else if (exercise.type === ExerciseType.WORD_ORDER) {
      isCorrect = normalize(syntaxOrder.join(' ')) === normalize(exercise.correctAnswer);
    } else if (exercise.type === ExerciseType.MULTIPLE_CHOICE || exercise.type === ExerciseType.MORPHOLOGY_ID) {
      isCorrect = normalize(selectedOption) === normalize(exercise.correctAnswer);
    } else {
      isCorrect = normalize(textInput) === normalize(exercise.correctAnswer);
    }

    setFeedback(isCorrect ? 'correct' : 'incorrect');
    setTimeout(() => onAnswer(isCorrect), 3500);
  };

  const toggleSyntaxWord = (word: string) => {
    if (syntaxOrder.includes(word)) {
      setSyntaxOrder(syntaxOrder.filter(w => w !== word));
    } else {
      setSyntaxOrder([...syntaxOrder, word]);
    }
  };

  const renderParadigm = () => {
    const data = exercise.paradigmData!;
    return (
      <div className="overflow-x-auto bg-[#fcf9f2] p-6 rounded-xl border-2 border-stone-200 shadow-inner">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="p-2 border-b-2 border-stone-300"></th>
              {data.cols.map(col => (
                <th key={col} className="p-2 font-cinzel text-[#8B0000] text-sm uppercase tracking-wider">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map(row => (
              <tr key={row}>
                <td className="p-2 font-cinzel text-stone-500 text-[10px] uppercase border-r-2 border-stone-200 bg-stone-100/30">{row}</td>
                {data.cols.map(col => {
                  const key = `${row}_${col}`;
                  const st = cellFeedback[key];
                  return (
                    <td key={col} className="p-1 border border-stone-200">
                      <input
                        type="text"
                        value={paradigmInputs[key] || ''}
                        onChange={(e) => setParadigmInputs(prev => ({ ...prev, [key]: e.target.value }))}
                        disabled={!!feedback}
                        className={`w-full p-2 text-sm rounded border-2 transition-all focus:outline-none ${
                          st === true ? 'bg-green-50 border-green-500 text-green-900' :
                          st === false ? 'bg-red-50 border-red-500 text-red-900 animate-shake' :
                          'bg-white border-stone-200 focus:border-[#D4AF37]'
                        }`}
                        placeholder="..."
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderWordOrder = () => {
    const options = exercise.wordOrderOptions || [];
    return (
      <div className="space-y-6">
        <div className="min-h-[80px] p-4 bg-stone-50 rounded-xl border-2 border-dashed border-stone-300 flex flex-wrap gap-2 items-center">
          {syntaxOrder.map((word, i) => (
            <button key={i} onClick={() => toggleSyntaxWord(word)} className="bg-[#8B0000] text-white px-4 py-2 rounded-lg font-cinzel text-sm animate-pop">
              {word}
            </button>
          ))}
          {syntaxOrder.length === 0 && <span className="text-stone-300 italic text-sm">Toca las palabras para construir la frase...</span>}
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {options.map((word, i) => (
            <button
              key={i}
              disabled={syntaxOrder.includes(word)}
              onClick={() => toggleSyntaxWord(word)}
              className={`px-4 py-2 rounded-lg border-2 font-cinzel text-sm transition-all ${
                syntaxOrder.includes(word) ? 'bg-stone-100 border-stone-100 text-stone-300' : 'bg-white border-stone-200 hover:border-[#D4AF37] text-stone-800 shadow-sm'
              }`}
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={`bg-white p-10 rounded-3xl shadow-2xl border-t-[12px] border-[#D4AF37] max-w-3xl mx-auto transition-all duration-500 relative ${
      feedback === 'correct' ? 'ring-8 ring-green-100' : feedback === 'incorrect' ? 'ring-8 ring-red-100' : ''
    }`}>
      {/* Exercise Paper Effect */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/papyros.png")' }}></div>

      <div className="flex justify-between items-center mb-8 relative z-10">
        <span className="bg-[#8B0000] text-white px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] shadow-md">
          {exercise.type.replace('_', ' ')}
        </span>
        <button 
          onClick={handleGetHint}
          disabled={loadingHint || hint !== null || !!feedback}
          className="text-amber-600 hover:text-amber-800 text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all"
        >
          {loadingHint ? '...' : hint ? `💡 ${hint}` : 'Consultar Oráculo'}
        </button>
      </div>

      <div className="mb-10 relative z-10">
        {exercise.latinContext && (
          <div className="mb-6 relative">
             <span className="absolute -top-4 -left-2 text-4xl text-[#D4AF37] opacity-40">"</span>
             <p className="text-2xl font-playfair italic text-stone-800 bg-[#fdfaf3] p-6 rounded-2xl border-l-8 border-[#8B0000] leading-relaxed">
               {exercise.latinContext}
             </p>
          </div>
        )}
        <h3 className="text-2xl font-lora text-stone-900 leading-snug font-medium">
          {exercise.question}
        </h3>
      </div>

      <div className="space-y-6 relative z-10">
        {exercise.type === ExerciseType.PARADIGM_COMPLETION && renderParadigm()}
        {exercise.type === ExerciseType.WORD_ORDER && renderWordOrder()}
        
        {(exercise.type === ExerciseType.MULTIPLE_CHOICE || exercise.type === ExerciseType.MORPHOLOGY_ID) && (
          <div className="grid grid-cols-1 gap-3">
            {exercise.options?.map((option, idx) => {
              const isSelected = selectedOption === option;
              return (
                <button
                  key={idx}
                  onClick={() => !feedback && setSelectedOption(option)}
                  className={`w-full text-left p-5 rounded-2xl border-2 transition-all flex items-center group ${
                    isSelected ? 'bg-[#8B0000] border-[#8B0000] text-white shadow-xl translate-x-2' : 'bg-white border-stone-100 hover:border-[#D4AF37] text-stone-700'
                  }`}
                >
                  <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center mr-4 font-cinzel text-xs ${isSelected ? 'border-white/50 bg-white/20' : 'border-stone-200'}`}>
                    {idx + 1}
                  </span>
                  <span className="font-medium">{option}</span>
                </button>
              );
            })}
          </div>
        )}

        {(exercise.type === ExerciseType.TEXT_ENTRY) && (
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            disabled={!!feedback}
            className="w-full p-6 rounded-2xl border-2 border-stone-200 text-xl font-lora focus:border-[#D4AF37] focus:ring-4 focus:ring-amber-50 outline-none transition-all shadow-inner"
            placeholder="Responde aquí..."
            onKeyDown={(e) => e.key === 'Enter' && textInput && handleSubmit()}
          />
        )}
      </div>

      <div className="mt-12 flex flex-col gap-6 relative z-10">
        {!feedback ? (
          <button
            onClick={handleSubmit}
            className="roman-red text-white font-cinzel px-12 py-5 rounded-full hover:bg-red-900 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 active:translate-y-0 text-lg tracking-widest"
          >
            Validar Responsum
          </button>
        ) : (
          <div className="p-8 bg-[#fdfaf3] rounded-3xl border-l-8 border-[#D4AF37] animate-slide-up shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{feedback === 'correct' ? '✨' : '🏛️'}</span>
              <h4 className="font-cinzel text-sm font-bold uppercase tracking-[0.2em] text-stone-700">
                {feedback === 'correct' ? '¡Optime!' : 'Explicatio'}
              </h4>
            </div>
            <p className="text-stone-800 leading-relaxed font-lora text-lg">
              {feedback === 'incorrect' && <span className="block font-bold text-red-700 mb-2">Respuesta esperada: {exercise.correctAnswer}</span>}
              {exercise.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExerciseCard;
