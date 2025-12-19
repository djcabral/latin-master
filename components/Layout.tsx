
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  userStats: any;
  onNavigate: (view: string) => void;
  activeView: string;
}

const Layout: React.FC<LayoutProps> = ({ children, userStats, onNavigate, activeView }) => {
  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: '🏛️' },
    { id: 'map', label: 'Campaña', icon: '🗺️' },
    { id: 'gymnasium', label: 'Gimnasio', icon: '⚔️' },
    { id: 'dictionary', label: 'Léxico', icon: '📜' },
  ];

  return (
    <div className="min-h-screen flex flex-col marble-bg">
      <header className="roman-red text-white py-4 px-6 shadow-2xl sticky top-0 z-50 border-b-4 border-[#D4AF37]">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => onNavigate('dashboard')}
          >
            <div className="w-10 h-10 bg-[#D4AF37] rounded-full flex items-center justify-center text-red-900 font-bold text-xl border-2 border-white">
              LM
            </div>
            <h1 className="text-2xl font-cinzel tracking-widest group-hover:text-[#D4AF37] transition-colors uppercase">
              LatinMaster
            </h1>
          </div>

          <nav className="hidden md:flex space-x-8 font-cinzel text-sm">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`transition-all hover:text-[#D4AF37] border-b-2 ${activeView === item.id ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-1">
              <span className="text-xl">❤️</span>
              <span className="font-bold">{userStats.lives}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-xl">✨</span>
              <span className="font-bold">{userStats.xp}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with bottom padding for mobile nav */}
      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl pb-24 md:pb-8">
        {children}
      </main>

      {/* Persistent Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t-[3px] border-[#D4AF37] z-50 flex justify-around items-center py-3 px-1 shadow-[0_-4px_12px_rgba(0,0,0,0.15)]">
        {navItems.map(item => (
          <button 
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${
              activeView === item.id 
                ? 'text-[#8B0000] scale-110 -translate-y-1' 
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <span className="text-2xl drop-shadow-sm">{item.icon}</span>
            <span className={`text-[10px] font-cinzel font-bold uppercase tracking-tighter ${
              activeView === item.id ? 'opacity-100' : 'opacity-70'
            }`}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      <footer className="bg-stone-900 text-stone-400 py-8 px-6 text-center border-t-4 border-[#D4AF37] hidden md:block">
        <p className="font-cinzel text-sm tracking-widest mb-2">S.P.Q.R.</p>
        <p className="text-xs italic">"Non scholae, sed vitae discimus" — Séneca</p>
      </footer>
    </div>
  );
};

export default Layout;
