
import React, { useState, useMemo, useEffect } from 'react';
import { marked } from 'marked';
import { CORE_VOCABULARY } from '../constants';
import { LatinWord } from '../types';
import { generateExampleSentence, getVerbConjugations, getNounDeclensions, getVerbPrincipalParts, getIrregularVerbNotes, getAdjectiveUsage, getAdjectiveParadigm } from '../geminiService';

interface DictionaryViewProps {
  wordMastery: Record<string, number>;
  onStartTraining: (topicId: string) => void;
}

type WordTab = 'general' | 'morphology' | 'analysis';

const DictionaryView: React.FC<DictionaryViewProps> = ({ wordMastery, onStartTraining }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPOS, setSelectedPOS] = useState<string>('all');
  const [subFilter, setSubFilter] = useState<string | number>('all');
  const [selectedWord, setSelectedWord] = useState<LatinWord | null>(null);
  const [activeTab, setActiveTab] = useState<WordTab>('general');
  
  // Loading states
  const [loadingSentence, setLoadingSentence] = useState(false);
  const [loadingConjugations, setLoadingConjugations] = useState(false);
  const [loadingDeclensions, setLoadingDeclensions] = useState(false);
  const [loadingPrincipalParts, setLoadingPrincipalParts] = useState(false);
  const [loadingIrregularNotes, setLoadingIrregularNotes] = useState(false);
  const [loadingAdjectiveUsage, setLoadingAdjectiveUsage] = useState(false);
  const [loadingAdjectiveParadigm, setLoadingAdjectiveParadigm] = useState(false);
  
  // Data states
  const [dynamicSentence, setDynamicSentence] = useState<{ latin: string, spanish: string } | null>(null);
  const [dynamicConjugations, setDynamicConjugations] = useState<string | null>(null);
  const [dynamicDeclensions, setDynamicDeclensions] = useState<any | null>(null);
  const [principalParts, setPrincipalParts] = useState<string | null>(null);
  const [irregularNotes, setIrregularNotes] = useState<string | null>(null);
  const [adjectiveUsage, setAdjectiveUsage] = useState<Array<{ latin: string, spanish: string, context: string, agreement: string }> | null>(null);
  const [adjectiveParadigm, setAdjectiveParadigm] = useState<any | null>(null);
  
  // Local UI states
  const [numberFilter, setNumberFilter] = useState<'both' | 'singular' | 'plural'>('both');

  const IRREGULAR_VERBS = ['sum', 'esse', 'fero', 'volo', 'nolo', 'malo', 'eo', 'fio', 'possum', 'edo'];

  const posOptions = [
    { id: 'all', label: 'Todos', icon: '🌍' },
    { id: 'noun', label: 'Sustantivos', icon: '📜' },
    { id: 'verb', label: 'Verbos', icon: '⚔️' },
    { id: 'adjective', label: 'Adjetivos', icon: '🎨' },
  ];

  const subFilters = {
    noun: [
      { id: 'all', label: 'Todas' },
      { id: 1, label: '1ª Declinación' },
      { id: 2, label: '2ª Declinación' },
      { id: 3, label: '3ª Declinación' },
      { id: 4, label: '4ª Declinación' },
      { id: 5, label: '5ª Declinación' },
    ],
    verb: [
      { id: 'all', label: 'Todas' },
      { id: 1, label: '1ª Conj. (-are)' },
      { id: 2, label: '2ª Conj. (-ere)' },
      { id: 3, label: '3ª Conj. (-ĕre)' },
      { id: 4, label: '4ª Conj. (-ire)' },
      { id: 0, label: 'Irregulares' },
    ]
  };

  useEffect(() => {
    setSubFilter('all');
  }, [selectedPOS]);

  const getPosIcon = (pos: string) => {
    switch (pos) {
      case 'noun': return '📜';
      case 'verb': return '⚔️';
      case 'adjective': return '🎨';
      default: return '🏛️';
    }
  };

  const filteredWords = useMemo(() => {
    return CORE_VOCABULARY.filter(w => {
      const matchesSearch = w.lemma.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           w.translation.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPOS = selectedPOS === 'all' || w.partOfSpeech === selectedPOS;
      
      let matchesSub = true;
      if (selectedPOS === 'noun' && subFilter !== 'all') {
        matchesSub = w.declension === subFilter;
      } else if (selectedPOS === 'verb' && subFilter !== 'all') {
        matchesSub = w.conjugation === subFilter;
      }

      return matchesSearch && matchesPOS && matchesSub;
    });
  }, [searchTerm, selectedPOS, subFilter]);

  const handleWordClick = (word: LatinWord) => {
    setSelectedWord(word);
    setActiveTab('general');
    // Reset data states
    setDynamicSentence(null);
    setDynamicConjugations(null);
    setDynamicDeclensions(null);
    setPrincipalParts(null);
    setIrregularNotes(null);
    setAdjectiveUsage(null);
    setAdjectiveParadigm(null);
    setNumberFilter('both');
  };

  // Content Generation Handlers
  const handleGenerateSentence = async () => {
    if (!selectedWord) return;
    setLoadingSentence(true);
    const result = await generateExampleSentence(selectedWord.lemma);
    setDynamicSentence(result);
    setLoadingSentence(false);
  };

  const handleGenerateConjugations = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'verb') return;
    setLoadingConjugations(true);
    const result = await getVerbConjugations(selectedWord.lemma);
    setDynamicConjugations(result);
    setLoadingConjugations(false);
  };

  const handleGenerateDeclensions = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'noun') return;
    setLoadingDeclensions(true);
    const result = await getNounDeclensions(selectedWord.lemma, selectedWord.gender || 'm', selectedWord.declension || 1);
    setDynamicDeclensions(result);
    setLoadingDeclensions(false);
  };

  const handleGeneratePrincipalParts = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'verb') return;
    setLoadingPrincipalParts(true);
    const pp = await getVerbPrincipalParts(selectedWord.lemma);
    setPrincipalParts(pp);
    setLoadingPrincipalParts(false);
  };

  const handleGenerateIrregularNotes = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'verb') return;
    setLoadingIrregularNotes(true);
    const result = await getIrregularVerbNotes(selectedWord.lemma);
    setIrregularNotes(result);
    setLoadingIrregularNotes(false);
  };

  const handleGenerateAdjectiveUsage = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'adjective') return;
    setLoadingAdjectiveUsage(true);
    const result = await getAdjectiveUsage(selectedWord.lemma);
    setAdjectiveUsage(result);
    setLoadingAdjectiveUsage(false);
  };

  const handleGenerateAdjectiveParadigm = async () => {
    if (!selectedWord || selectedWord.partOfSpeech !== 'adjective') return;
    setLoadingAdjectiveParadigm(true);
    const result = await getAdjectiveParadigm(selectedWord.lemma);
    setAdjectiveParadigm(result);
    setLoadingAdjectiveParadigm(false);
  };

  const getGenderStyle = (context: string) => {
    const ctx = context.toLowerCase();
    if (ctx.includes('masculino')) return { color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', icon: '⚔️', label: 'Masculinus' };
    if (ctx.includes('femenino')) return { color: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-200', icon: '🕊️', label: 'Feminina' };
    if (ctx.includes('neutro')) return { color: 'text-stone-700', bg: 'bg-stone-50', border: 'border-stone-300', icon: '⚖️', label: 'Neutrum' };
    return { color: 'text-[#D4AF37]', bg: 'bg-amber-50', border: 'border-amber-200', icon: '✦', label: context };
  };

  const renderAdjectiveParadigmTable = (data: any[]) => (
    <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-stone-50 border-b border-stone-200">
            <th className="p-3 font-cinzel text-[10px] uppercase text-stone-400">Casus</th>
            <th className="p-3 font-cinzel text-[10px] uppercase text-blue-700 text-center">M.</th>
            <th className="p-3 font-cinzel text-[10px] uppercase text-rose-700 text-center">F.</th>
            <th className="p-3 font-cinzel text-[10px] uppercase text-stone-600 text-center">N.</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-b border-stone-50">
              <td className="p-3 font-cinzel text-xs font-bold text-stone-400">{row.case}</td>
              <td className="p-3 font-lora text-center text-stone-800">{row.m}</td>
              <td className="p-3 font-lora text-center text-stone-800">{row.f}</td>
              <td className="p-3 font-lora text-center text-stone-800">{row.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="animate-fade-in space-y-10 pb-20">
      <div className="text-center max-w-4xl mx-auto space-y-8">
        <h2 className="text-5xl font-cinzel text-[#8B0000]">Thesaurus Linguae</h2>
        
        <div className="space-y-6">
          <div className="relative max-w-2xl mx-auto">
            <input 
              type="text" 
              placeholder="Buscar en la biblioteca..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-6 pl-14 rounded-full border-4 border-[#D4AF37] bg-white text-xl font-lora outline-none shadow-xl focus:ring-4 focus:ring-amber-50 transition-all"
            />
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl">🔍</span>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {posOptions.map((opt) => (
              <button 
                key={opt.id} 
                onClick={() => setSelectedPOS(opt.id)} 
                className={`px-8 py-3 rounded-full font-cinzel text-sm border-2 transition-all flex items-center gap-2 ${
                  selectedPOS === opt.id 
                    ? 'bg-[#8B0000] border-[#8B0000] text-white shadow-lg' 
                    : 'bg-white border-stone-200 text-stone-600 hover:border-[#D4AF37]'
                }`}
              >
                <span>{opt.icon}</span> {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Word List */}
        <div className="md:col-span-1 bg-white/50 p-4 rounded-3xl border-2 border-stone-200 h-[650px] overflow-y-auto space-y-2 scrollbar-hide">
          {filteredWords.length > 0 ? filteredWords.map(word => {
            const mastery = wordMastery[word.lemma] || 0;
            return (
              <button
                key={word.id}
                onClick={() => handleWordClick(word)}
                className={`w-full text-left p-4 rounded-2xl transition-all border-2 ${selectedWord?.id === word.id ? 'bg-[#8B0000] border-[#8B0000] text-white shadow-lg' : 'bg-white border-stone-50 hover:border-amber-200 text-stone-800'}`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-lg">{word.lemma}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${selectedWord?.id === word.id ? 'text-amber-200' : 'text-stone-400'}`}>
                    {getPosIcon(word.partOfSpeech)} {word.partOfSpeech}
                  </span>
                </div>
                <div className="h-1 w-full bg-stone-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-[#D4AF37] transition-all" style={{ width: `${mastery}%` }}></div>
                </div>
              </button>
            );
          }) : (
            <div className="text-center py-20 opacity-30 italic font-cinzel">Nihil inventum</div>
          )}
        </div>

        {/* Word Detail View */}
        <div className="md:col-span-3">
          {selectedWord ? (
            <div className="bg-white p-0 rounded-[3rem] shadow-2xl border-4 border-[#D4AF37] marble-bg relative overflow-hidden flex flex-col min-h-[650px]">
              
              {/* Header with main identification */}
              <div className="p-10 border-b-2 border-stone-100 bg-stone-50/50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-6xl font-cinzel text-[#8B0000] mb-2">{selectedWord.lemma}</h3>
                    <p className="text-3xl text-stone-500 font-playfair italic">{selectedWord.translation}</p>
                  </div>
                  <div className="text-right">
                     <p className="text-[10px] uppercase font-bold text-stone-400 tracking-[0.2em] mb-1">Maestría</p>
                     <p className="text-4xl font-cinzel text-[#D4AF37] font-bold">{wordMastery[selectedWord.lemma] || 0}%</p>
                  </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex gap-4 mt-10">
                  {[
                    { id: 'general', label: 'General', icon: '🏛️' },
                    { id: 'morphology', label: 'Morfología', icon: '📜' },
                    { id: 'analysis', label: 'Estudio', icon: '⚔️' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as WordTab)}
                      className={`px-8 py-3 rounded-full font-cinzel text-xs uppercase tracking-widest transition-all flex items-center gap-2 border-2 ${
                        activeTab === tab.id 
                          ? 'bg-[#8B0000] border-[#8B0000] text-white shadow-md scale-105' 
                          : 'bg-white border-stone-100 text-stone-400 hover:border-amber-200'
                      }`}
                    >
                      <span>{tab.icon}</span> {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content Areas */}
              <div className="p-10 flex-grow overflow-y-auto">
                
                {/* TAB: GENERAL */}
                {activeTab === 'general' && (
                  <div className="space-y-10 animate-fade-in">
                    {/* NEW SECTION FOR VERB PRINCIPAL PARTS */}
                    {selectedWord.partOfSpeech === 'verb' && (
                       <div className="bg-white p-6 rounded-2xl border-2 border-[#D4AF37]/20 shadow-sm">
                          <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-3">Partes Principales (Partes Principales)</p>
                          {principalParts ? (
                            <p className="font-lora text-[#8B0000] text-2xl italic font-bold animate-pop">{principalParts}</p>
                          ) : (
                            <button 
                              onClick={handleGeneratePrincipalParts} 
                              disabled={loadingPrincipalParts}
                              className="group flex items-center gap-3 bg-[#fdfaf3] border-2 border-[#D4AF37] px-6 py-3 rounded-xl transition-all hover:bg-[#8B0000] hover:text-white active:scale-95"
                            >
                              <span className="text-xl group-hover:animate-spin">🏺</span>
                              <span className="font-cinzel text-xs font-bold uppercase tracking-widest">
                                {loadingPrincipalParts ? 'Consultando Códice...' : 'Get Principal Parts'}
                              </span>
                            </button>
                          )}
                       </div>
                    )}

                    <div className="bg-[#fcf9f2] p-10 rounded-[2.5rem] border-2 border-stone-100 shadow-inner relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl font-cinzel pointer-events-none">SPQR</div>
                      <h4 className="font-cinzel text-xs font-bold text-stone-400 uppercase tracking-[0.3em] mb-6">Exemplum Contextuale</h4>
                      
                      {selectedWord.exampleSentence ? (
                        <div className="space-y-4">
                          <p className="text-4xl font-playfair italic text-stone-800 leading-relaxed">"{selectedWord.exampleSentence}"</p>
                          <p className="text-stone-500 text-2xl font-lora">— {selectedWord.exampleTranslation}</p>
                        </div>
                      ) : dynamicSentence ? (
                        <div className="space-y-4 animate-fade-in">
                          <p className="text-4xl font-playfair italic text-stone-800 leading-relaxed">"{dynamicSentence.latin}"</p>
                          <p className="text-stone-500 text-2xl font-lora">— {dynamicSentence.spanish}</p>
                        </div>
                      ) : (
                        <div className="text-center py-10">
                           <button 
                             onClick={handleGenerateSentence} 
                             disabled={loadingSentence}
                             className="text-[#D4AF37] font-cinzel text-sm border-b-2 border-dashed border-[#D4AF37] hover:text-[#8B0000] transition-all"
                           >
                              {loadingSentence ? 'Inscribiendo papiro...' : '✨ Generar frase de ejemplo con IA'}
                           </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">Parte de la Oración</p>
                        <p className="font-cinzel text-[#8B0000] text-lg capitalize">{selectedWord.partOfSpeech}</p>
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
                        <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-2">Tipo Gramatical</p>
                        <p className="font-cinzel text-[#8B0000] text-lg">
                          {selectedWord.partOfSpeech === 'noun' ? `${selectedWord.declension}ª Declinación` : 
                           selectedWord.partOfSpeech === 'verb' ? `${selectedWord.conjugation === 0 ? 'Irregular' : `${selectedWord.conjugation}ª Conj.`}` : 
                           'Invariable'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB: MORPHOLOGY */}
                {activeTab === 'morphology' && (
                  <div className="animate-fade-in space-y-8">
                    {selectedWord.partOfSpeech === 'noun' && (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-cinzel text-stone-800 text-lg uppercase tracking-widest">Paradigma de Declinación</h4>
                          {dynamicDeclensions && (
                            <div className="flex bg-stone-100 p-1 rounded-lg text-[10px] font-cinzel font-bold">
                              <button onClick={() => setNumberFilter('singular')} className={`px-4 py-1 rounded ${numberFilter === 'singular' ? 'bg-white shadow' : ''}`}>Sing.</button>
                              <button onClick={() => setNumberFilter('plural')} className={`px-4 py-1 rounded ${numberFilter === 'plural' ? 'bg-white shadow' : ''}`}>Plur.</button>
                              <button onClick={() => setNumberFilter('both')} className={`px-4 py-1 rounded ${numberFilter === 'both' ? 'bg-white shadow' : ''}`}>Ambos</button>
                            </div>
                          )}
                        </div>

                        {dynamicDeclensions ? (
                          <div className="grid grid-cols-1 gap-4">
                            {dynamicDeclensions.cases.map((c: any, idx: number) => (
                              <div key={idx} className="bg-stone-50/50 p-4 rounded-xl border border-stone-200 flex items-center justify-between group hover:bg-white transition-colors">
                                <span className="font-cinzel text-[#8B0000] text-[10px] font-bold w-24">{c.name}</span>
                                <div className="flex-grow flex gap-4 text-center">
                                  {(numberFilter === 'both' || numberFilter === 'singular') && (
                                    <div className="flex-1">
                                      <span className="text-[8px] block text-stone-400 mb-1">SING.</span>
                                      <span className="font-lora text-lg font-bold text-stone-800" dangerouslySetInnerHTML={{ __html: c.singular }}></span>
                                    </div>
                                  )}
                                  {(numberFilter === 'both' || numberFilter === 'plural') && (
                                    <div className="flex-1">
                                      <span className="text-[8px] block text-stone-400 mb-1">PLUR.</span>
                                      <span className="font-lora text-lg font-bold text-stone-800" dangerouslySetInnerHTML={{ __html: c.plural }}></span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-20 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
                             <p className="text-stone-400 italic mb-6">El léxico básico no incluye tablas para este sustantivo.</p>
                             <button onClick={handleGenerateDeclensions} disabled={loadingDeclensions} className="roman-red text-white px-8 py-3 rounded-full font-cinzel text-[10px] tracking-widest shadow-lg">
                                {loadingDeclensions ? 'Consultando...' : '⚡ Generar Declinación Completa (IA)'}
                             </button>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedWord.partOfSpeech === 'verb' && (
                      <div className="space-y-6">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-cinzel text-stone-800 text-lg uppercase tracking-widest">Cuadro de Conjugación</h4>
                          <button onClick={() => onStartTraining('verb-present')} className="bg-stone-900 text-white px-4 py-2 rounded-lg font-cinzel text-[10px] uppercase tracking-widest hover:bg-[#8B0000] transition-colors">
                            ⚔️ Entrenar
                          </button>
                        </div>
                        {dynamicConjugations ? (
                          <div className="prose-roman bg-white p-8 rounded-2xl shadow-inner border border-stone-200 overflow-x-auto" dangerouslySetInnerHTML={{ __html: marked.parse(dynamicConjugations) }} />
                        ) : (
                          <div className="text-center py-20 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
                             <button onClick={handleGenerateConjugations} disabled={loadingConjugations} className="roman-red text-white px-8 py-3 rounded-full font-cinzel text-[10px] tracking-widest shadow-lg">
                                {loadingConjugations ? 'Inscribiendo...' : '⚔️ Conjugar en Tiempos de Indicativo (IA)'}
                             </button>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedWord.partOfSpeech === 'adjective' && (
                      <div className="space-y-6">
                        <h4 className="font-cinzel text-stone-800 text-lg uppercase tracking-widest">Paradigma Tripartito</h4>
                        {adjectiveParadigm ? (
                          <div className="space-y-6">
                            <h5 className="font-cinzel text-[10px] text-stone-400 tracking-[0.2em]">SINGULARIS</h5>
                            {renderAdjectiveParadigmTable(adjectiveParadigm.singular)}
                            <h5 className="font-cinzel text-[10px] text-stone-400 tracking-[0.2em] mt-8">PLURALIS</h5>
                            {renderAdjectiveParadigmTable(adjectiveParadigm.plural)}
                          </div>
                        ) : (
                          <div className="text-center py-20 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
                             <button onClick={handleGenerateAdjectiveParadigm} disabled={loadingAdjectiveParadigm} className="roman-red text-white px-8 py-3 rounded-full font-cinzel text-[10px] tracking-widest shadow-lg">
                                {loadingAdjectiveParadigm ? 'Analizando...' : '🎨 Generar Paradigma Adjetival (IA)'}
                             </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB: ANALYSIS */}
                {activeTab === 'analysis' && (
                  <div className="animate-fade-in space-y-8">
                    {selectedWord.partOfSpeech === 'verb' && (
                      <div className="grid grid-cols-1 gap-8">
                        <div className="bg-[#fcf9f2] p-8 rounded-3xl border border-stone-100">
                          <h5 className="font-cinzel text-[#8B0000] text-sm uppercase mb-4 tracking-widest">Partes Principales</h5>
                          {principalParts ? (
                            <p className="text-2xl font-playfair italic text-stone-800 bg-white p-4 rounded-xl border border-stone-200">{principalParts}</p>
                          ) : (
                            <button onClick={handleGeneratePrincipalParts} disabled={loadingPrincipalParts} className="text-stone-400 italic text-sm hover:text-[#8B0000]">
                              {loadingPrincipalParts ? 'Consultando Códices...' : '🔍 Descubrir partes principales con IA'}
                            </button>
                          )}
                        </div>
                        <div className="bg-[#fcf9f2] p-8 rounded-3xl border border-stone-100">
                          <h5 className="font-cinzel text-[#8B0000] text-sm uppercase mb-4 tracking-widest">Comentarios Filológicos</h5>
                          {irregularNotes ? (
                            <div className="prose-roman bg-white p-6 rounded-xl border border-stone-200 text-sm max-h-[300px] overflow-y-auto" dangerouslySetInnerHTML={{ __html: marked.parse(irregularNotes) }} />
                          ) : (
                            <button onClick={handleGenerateIrregularNotes} disabled={loadingIrregularNotes} className="bg-[#8B0000] text-white px-6 py-2 rounded-full font-cinzel text-[10px] tracking-widest">
                              {loadingIrregularNotes ? 'Analizando...' : '⚡ Analizar Irregularidades con IA'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedWord.partOfSpeech === 'adjective' && (
                      <div className="space-y-6">
                        <h4 className="font-cinzel text-stone-800 text-lg uppercase tracking-widest">Ejemplos de Concordancia</h4>
                        {adjectiveUsage ? (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {adjectiveUsage.map((usage, idx) => {
                              const style = getGenderStyle(usage.context);
                              return (
                                <div key={idx} className={`${style.bg} ${style.border} border-2 p-6 rounded-2xl shadow-sm space-y-3`}>
                                  <span className={`inline-block px-2 py-0.5 rounded-full text-[8px] font-bold uppercase ${style.color} bg-white border ${style.border}`}>
                                    {style.label}
                                  </span>
                                  <p className="font-playfair italic text-lg text-stone-800">"{usage.latin}"</p>
                                  <p className="text-xs text-stone-500 font-lora">{usage.spanish}</p>
                                  <p className="text-[9px] text-stone-300 font-bold uppercase tracking-tighter">{usage.agreement}</p>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-20 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200">
                             <button onClick={handleGenerateAdjectiveUsage} disabled={loadingAdjectiveUsage} className="roman-red text-white px-8 py-3 rounded-full font-cinzel text-[10px] tracking-widest shadow-lg">
                                {loadingAdjectiveUsage ? 'Generando...' : '🎨 Ver Ejemplos de Uso (IA)'}
                             </button>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedWord.partOfSpeech !== 'verb' && selectedWord.partOfSpeech !== 'adjective' && (
                      <div className="text-center py-32 opacity-20 italic font-cinzel">
                        Nulla analítica addita
                      </div>
                    )}
                  </div>
                )}

              </div>
              
              {/* Context Footer (persistent but small) */}
              <div className="px-10 py-4 bg-stone-100/50 border-t border-stone-200 text-center">
                 <p className="text-[10px] font-cinzel text-stone-400 italic">"Nulla dies sine linea" — No dejes pasar un día sin estudiar.</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-stone-300 py-32 bg-white/20 rounded-[3rem] border-4 border-dashed border-stone-200">
               <span className="text-9xl opacity-20 mb-8">🏺</span>
               <p className="font-cinzel text-3xl opacity-40">Selecciona un vocablo para estudiarlo</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DictionaryView;
