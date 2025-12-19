
import React from 'react';
import { PRACTICE_TOPICS } from '../constants';
import { PracticeTopic } from '../types';

interface GymnasiumProps {
  onSelectTopic: (topic: PracticeTopic) => void;
  trainingPoints: Record<string, number>;
}

const Gymnasium: React.FC<GymnasiumProps> = ({ onSelectTopic, trainingPoints }) => {
  return (
    <div className="space-y-12 animate-fade-in pb-20">
      <div className="text-center bg-[#8B0000] text-white p-12 rounded-[3rem] shadow-2xl border-4 border-[#D4AF37] relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/papyros.png")' }}></div>
        <h2 className="text-5xl font-cinzel mb-4 relative z-10">Campus Martius</h2>
        <div className="w-32 h-1 bg-[#D4AF37] mx-auto mb-6 relative z-10"></div>
        <p className="text-xl italic max-w-2xl mx-auto font-lora relative z-10">
          "In pace, ut sapiens, aptarit idonea bello." <br/>
          (En la paz, como sabio, prepárate para la guerra).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {PRACTICE_TOPICS.map(topic => {
          const points = trainingPoints[topic.id] || 0;
          return (
            <div key={topic.id} className="bg-white p-8 rounded-3xl border-2 border-stone-200 shadow-xl hover:shadow-2xl transition-all group relative overflow-hidden">
              <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-500">{topic.icon}</div>
              <h4 className="text-2xl font-cinzel text-[#8B0000] mb-2">{topic.title}</h4>
              <p className="text-sm text-stone-500 font-lora mb-8">{topic.description}</p>
              
              <div className="space-y-2 mb-8">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-stone-400">
                  <span>Maestría Militar</span>
                  <span>{points} TP</span>
                </div>
                <div className="h-3 bg-stone-100 rounded-full overflow-hidden border border-stone-200 p-0.5">
                  <div 
                    className="h-full bg-gradient-to-r from-red-800 to-amber-500 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(100, (points / 50) * 100)}%` }}
                  ></div>
                </div>
              </div>

              <button
                onClick={() => onSelectTopic(topic)}
                className="w-full py-4 rounded-xl font-cinzel text-xs uppercase tracking-widest bg-stone-900 text-white hover:bg-[#8B0000] transition-all shadow-lg active:scale-95"
              >
                Entrenar
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Gymnasium;
