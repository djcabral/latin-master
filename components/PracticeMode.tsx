
import React from 'react';
import { PRACTICE_TOPICS } from '../constants';
import { PracticeTopic } from '../types';

interface PracticeModeProps {
  onSelectTopic: (topic: PracticeTopic) => void;
}

const PracticeMode: React.FC<PracticeModeProps> = ({ onSelectTopic }) => {
  const grammarTopics = PRACTICE_TOPICS.filter(t => t.category === 'grammar');
  const vocabTopics = PRACTICE_TOPICS.filter(t => t.category === 'vocabulary');

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      <div className="text-center">
        <h2 className="text-4xl font-cinzel text-[#8B0000] mb-2">Schola (Práctica Libre)</h2>
        <div className="w-24 h-1 bg-[#D4AF37] mx-auto mb-4"></div>
        <p className="text-stone-500 italic max-w-xl mx-auto">
          "Repetitio est mater studiorum." Practica sin miedo a perder vidas.
        </p>
      </div>

      <section>
        <h3 className="text-xl font-cinzel text-stone-700 mb-6 flex items-center">
          <span className="mr-3">📜</span> Gramática
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {grammarTopics.map(topic => (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              className="bg-white p-6 rounded-xl border-2 border-stone-100 hover:border-[#D4AF37] hover:shadow-xl transition-all text-left group"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{topic.icon}</div>
              <h4 className="text-lg font-bold text-stone-800 mb-1">{topic.title}</h4>
              <p className="text-sm text-stone-500">{topic.description}</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-xl font-cinzel text-stone-700 mb-6 flex items-center">
          <span className="mr-3">🏺</span> Vocabulario Temático
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vocabTopics.map(topic => (
            <button
              key={topic.id}
              onClick={() => onSelectTopic(topic)}
              className="bg-white p-6 rounded-xl border-2 border-stone-100 hover:border-[#D4AF37] hover:shadow-xl transition-all text-left group"
            >
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">{topic.icon}</div>
              <h4 className="text-lg font-bold text-stone-800 mb-1">{topic.title}</h4>
              <p className="text-sm text-stone-500">{topic.description}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PracticeMode;
