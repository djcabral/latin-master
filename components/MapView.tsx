
import React from 'react';
import { REGIONS, LEVELS } from '../constants';
import { UserStats } from '../types';

interface MapViewProps {
  userStats: UserStats;
  onSelectLevel: (levelId: number) => void;
}

const MapView: React.FC<MapViewProps> = ({ userStats, onSelectLevel }) => {
  return (
    <div className="space-y-12">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-cinzel text-[#8B0000] mb-2 tracking-widest">Tabula Mundi</h2>
        <div className="w-24 h-1 bg-[#D4AF37] mx-auto"></div>
        <p className="text-stone-500 mt-4 italic">Explora las provincias del imperio y domina su lengua.</p>
      </div>

      {REGIONS.map((region) => {
        const isUnlocked = userStats.unlockedRegions.includes(region.id);
        
        return (
          <div key={region.id} className={`relative rounded-2xl overflow-hidden shadow-2xl border-4 ${isUnlocked ? 'border-[#D4AF37]' : 'border-stone-300 opacity-75'}`}>
            <div 
              className="h-64 bg-cover bg-center"
              style={{ backgroundImage: `url(${region.imageUrl})` }}
            >
              <div className="absolute inset-0 bg-black/40 flex flex-col justify-center items-center text-white p-6">
                <h3 className="text-3xl font-cinzel tracking-wider mb-2">{region.name}</h3>
                {!isUnlocked && (
                  <div className="flex items-center space-x-2 bg-stone-900/80 px-4 py-2 rounded-full">
                    <span>🔒</span>
                    <span className="text-sm font-bold uppercase tracking-widest">Provincia bloqueada</span>
                  </div>
                )}
              </div>
            </div>

            {isUnlocked && (
              <div className="p-8 bg-white grid grid-cols-2 md:grid-cols-5 gap-6">
                {region.levels.map((levelId) => {
                  const levelData = LEVELS.find(l => l.id === levelId);
                  const isCompleted = userStats.completedLevels[levelId] !== undefined;
                  const stars = userStats.completedLevels[levelId] || 0;
                  
                  if (!levelData) return null;

                  return (
                    <button
                      key={levelId}
                      onClick={() => onSelectLevel(levelId)}
                      className={`group relative p-4 rounded-xl border-2 transition-all flex flex-col items-center ${
                        isCompleted ? 'border-green-200 bg-green-50' : 'border-stone-100 hover:border-[#D4AF37] hover:shadow-lg'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-cinzel text-xl mb-2 transition-transform group-hover:scale-110 ${
                        isCompleted ? 'bg-green-500 text-white' : 'bg-stone-200 text-stone-600'
                      }`}>
                        {levelId}
                      </div>
                      <span className="text-xs font-bold uppercase text-stone-500 tracking-tighter text-center">
                        {levelData.title}
                      </span>
                      <div className="flex mt-2">
                        {[1, 2, 3].map(s => (
                          <span key={s} className={`text-xs ${s <= stars ? 'text-amber-400' : 'text-stone-300'}`}>
                            ★
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default MapView;
