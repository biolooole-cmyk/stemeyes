/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  Settings2, 
  Info, 
  Play, 
  Pause, 
  RotateCcw, 
  Eye, 
  Brain, 
  Zap, 
  AlertCircle,
  ChevronRight,
  TrendingUp,
  Target,
  Trophy,
  History,
  FlaskConical,
  Glasses
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';
import { EYE_STRUCTURES } from './data/structures';
import { SimulationState, SimulationLevel, PathologyType, StructureInfo } from './types';

// --- Components ---

const Header = () => (
  <header className="border-b border-gray-200 bg-white p-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
        <Eye size={24} />
      </div>
      <div>
        <h1 className="text-xl font-bold text-gray-900 leading-none">STEM EyeSim</h1>
        <p className="text-xs text-gray-500 mt-1">Зоровий аналізатор: Будова та Фізіологія</p>
      </div>
    </div>
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-full">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs font-medium text-green-700">Система активна</span>
      </div>
    </div>
  </header>
);

const InfoModal = ({ structure, onClose }: { structure: StructureInfo; onClose: () => void }) => (
  <AnimatePresence>
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-gray-900">{structure.name}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <XIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <div className="space-y-6">
          <section>
            <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">Опис та Будова</h3>
            <p className="text-gray-700 leading-relaxed text-sm">{structure.description}</p>
          </section>
          
          <section>
            <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-2">Фізіологічна Функція</h3>
            <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 italic text-sm text-indigo-900">
              {structure.function}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <section>
              <h3 className="text-sm font-semibold text-orange-600 tracking-wider mb-2">Особливості</h3>
              <p className="text-gray-600 text-xs leading-relaxed">{structure.features}</p>
            </section>
            <section>
              <h3 className="text-sm font-semibold text-red-600 tracking-wider mb-2">Клінічне значення</h3>
              <p className="text-gray-600 text-xs leading-relaxed">{structure.clinicalSignificance}</p>
            </section>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="mt-8 w-full py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors"
        >
          Зрозуміло
        </button>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// --- Main App Component ---

export default function App() {
  const [state, setState] = useState<SimulationState>({
    level: 'beginner',
    pathology: 'none',
    lightIntensity: 60,
    focusDistance: 50,
    isRunning: true,
    simulationSpeed: 1,
    currentPhase: 0
  });

  const [activeStructure, setActiveStructure] = useState<StructureInfo | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [dataPoints, setDataPoints] = useState<{ time: number; signal: number; activity: number }[]>([]);
  const [missions] = useState([
    { id: 1, title: 'Адаптація до темряви', description: 'Зменшіть інтенсивність світла та спостерігайте за реакцією паличок.', completed: false },
    { id: 2, title: 'Корекція зору', description: 'Виправте короткозорість за допомогою лінз.', completed: false }
  ]);

  // Analytics logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (state.isRunning) {
      interval = setInterval(() => {
        setDataPoints(prev => {
          const lastTime = prev.length > 0 ? prev[prev.length - 1].time : 0;
          const noise = Math.random() * 5;
          const signal = state.lightIntensity * (1 + (Math.sin(lastTime / 10) * 0.1)) + noise;
          const activity = signal * (state.pathology === 'retinal_degeneration' ? 0.3 : 1);
          const newData = [...prev, { time: lastTime + 1, signal, activity }];
          return newData.slice(-50);
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [state.isRunning, state.lightIntensity, state.pathology]);

  // Optical Calculations (Simplified for visualization)
  const focalPointX = useMemo(() => {
    const base = 420;
    if (state.pathology === 'myopia') return base - 35; // Focal point before retina
    if (state.pathology === 'hyperopia') return base + 35; // Focal point after retina
    return base;
  }, [state.pathology]);

  const lensCurve = useMemo(() => {
    const focusFactor = state.focusDistance / 100;
    return 10 + (30 * focusFactor);
  }, [state.focusDistance]);

  const handleStructureClick = (id: string) => {
    if (EYE_STRUCTURES[id]) {
      setActiveStructure(EYE_STRUCTURES[id]);
    }
  };

  const getPathologyDescription = (type: PathologyType) => {
    switch(type) {
      case 'none': return 'Норма';
      case 'myopia': return 'Короткозорість';
      case 'hyperopia': return 'Далекозорість';
      case 'astigmatism': return 'Астигматизм';
      case 'cataract': return 'Катаракта';
      case 'glaucoma': return 'Глаукома';
      case 'retinal_degeneration': return 'Макулодистрофія';
      case 'color_blindness': return 'Дальтонізм';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-indigo-100 transition-all duration-300">
      <Header />

      <main className="flex-1 flex flex-col lg:flex-row p-4 lg:p-6 gap-6 overflow-hidden max-w-[1600px] mx-auto w-full">
        
        {/* Left Panel: Level & Controls */}
        <aside className="lg:w-80 flex flex-col gap-6 shrink-0 order-2 lg:order-1">
          
          {/* Level Selection */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 text-gray-900">
              <Settings2 size={18} className="text-indigo-600" />
              <h2 className="font-bold underline decoration-indigo-200 decoration-2 underline-offset-4 tracking-tight">Рівень Симуляції</h2>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'beginner', label: 'Початковий', color: 'bg-green-500' },
                { id: 'intermediate', label: 'Середній', color: 'bg-yellow-500' },
                { id: 'advanced', label: 'Високий', color: 'bg-red-500' },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => setState(s => ({ ...s, level: lvl.id as SimulationLevel }))}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-xl transition-all border text-sm",
                    state.level === lvl.id 
                      ? "bg-gray-900 text-white border-gray-900 shadow-lg scale-[1.02]" 
                      : "bg-gray-50 text-gray-600 border-gray-100 hover:border-gray-300"
                  )}
                >
                  <span className="font-medium">{lvl.label}</span>
                  <div className={cn("w-2 h-2 rounded-full", lvl.color)} />
                </button>
              ))}
            </div>
          </div>

          {/* Experiment Controls */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-6 text-gray-900">
              <FlaskConical size={18} className="text-indigo-600" />
              <h2 className="font-bold underline decoration-indigo-200 decoration-2 underline-offset-4 tracking-tight">Параметри</h2>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <span>Яскравість</span>
                  <span className="text-indigo-600">{state.lightIntensity}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={state.lightIntensity}
                  onChange={(e) => setState(s => ({ ...s, lightIntensity: Number(e.target.value) }))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  <span>Фокусування</span>
                  <span className="text-indigo-600">{state.focusDistance}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  value={state.focusDistance}
                  onChange={(e) => setState(s => ({ ...s, focusDistance: Number(e.target.value) }))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  onClick={() => setState(s => ({ ...s, isRunning: !s.isRunning }))}
                  className={cn(
                    "flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md",
                    state.isRunning ? "bg-rose-50 text-rose-600 hover:bg-rose-100" : "bg-indigo-600 text-white hover:bg-indigo-700"
                  )}
                >
                  {state.isRunning ? <Pause size={18} /> : <Play size={18} />}
                  <span className="font-bold text-sm tracking-wide">{state.isRunning ? 'Стоп' : 'Старт'}</span>
                </button>
                <button 
                  onClick={() => setState(s => ({ ...s, pathology: 'none', lightIntensity: 60, focusDistance: 50 }))}
                  className="w-12 h-12 flex items-center justify-center bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 active:scale-95 transition-all shadow-sm"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Pathologies */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 text-gray-900">
              <Glasses size={18} className="text-indigo-600" />
              <h2 className="font-bold underline decoration-indigo-200 decoration-2 underline-offset-4 tracking-tight">Патології</h2>
            </div>
            <div className="grid grid-cols-1 gap-1 max-h-[300px] overflow-y-auto pr-1">
              {[
                { id: 'none', label: 'Норма' },
                { id: 'myopia', label: 'Короткозорість' },
                { id: 'hyperopia', label: 'Далекозорість' },
                { id: 'astigmatism', label: 'Астигматизм' },
                { id: 'cataract', label: 'Катаракта' },
                { id: 'glaucoma', label: 'Глаукома' },
                { id: 'retinal_degeneration', label: 'Макулодистрофія' },
                { id: 'color_blindness', label: 'Дальтонізм' },
              ].map((p) => (
                <button
                  key={p.id}
                  onClick={() => setState(s => ({ ...s, pathology: p.id as PathologyType }))}
                  className={cn(
                    "text-left px-4 py-2.5 rounded-lg transition-all text-sm group",
                    state.pathology === p.id 
                      ? "bg-indigo-600 text-white font-bold shadow-sm" 
                      : "text-gray-600 bg-gray-50 border border-transparent hover:border-indigo-200 hover:bg-indigo-50/50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <div className={cn("w-1.5 h-1.5 rounded-full", state.pathology === p.id ? "bg-white" : "bg-gray-300 group-hover:bg-indigo-400")} />
                    {p.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Panel: Visualization */}
        <section className="flex-1 flex flex-col gap-6 min-w-0 order-1 lg:order-2">
          
          <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden flex flex-col flex-1 relative min-h-[500px]">
            
            {/* Visual Overlays */}
            <div className="absolute top-8 left-8 z-10 flex flex-col gap-3 pointer-events-none">
              <motion.div 
                animate={{ scale: state.isRunning ? 1 : 0.95 }}
                className="bg-white/90 backdrop-blur-md px-5 py-2.5 border border-white rounded-2xl shadow-sm flex items-center gap-3"
              >
                <div className={cn("w-2 h-2 rounded-full", state.isRunning ? "bg-emerald-500 animate-pulse" : "bg-gray-300")} />
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Фаза: {state.isRunning ? 'Обробка імпульсу' : 'Очікування'}
                </span>
              </motion.div>
              
              <AnimatePresence>
                {state.pathology !== 'none' && (
                  <motion.div 
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    className="bg-rose-600 px-5 py-2.5 rounded-2xl shadow-lg flex items-center gap-3 text-white"
                  >
                    <AlertCircle size={16} />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] leading-none mb-1 opacity-70">Detecting Pathology</span>
                      <span className="text-sm font-black tracking-tight">{getPathologyDescription(state.pathology)}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Structure Tooltip */}
            <AnimatePresence>
              {hoveredId && EYE_STRUCTURES[hoveredId] && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute bottom-8 right-8 z-20 bg-gray-900 text-white p-5 rounded-2xl shadow-2xl max-w-xs border border-white/10 pointer-events-none"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Info size={14} className="text-indigo-400" />
                    <span className="font-black text-xs uppercase tracking-widest">{EYE_STRUCTURES[hoveredId].name}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
                    {EYE_STRUCTURES[hoveredId].description}
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/5 text-[9px] text-indigo-400 font-bold tracking-widest uppercase flex items-center justify-between">
                    <span>Натисніть для деталей</span>
                    <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Simulation Stage */}
            <div className="flex-1 flex items-center justify-center p-4 bg-radial-[at_50%_50%] from-indigo-50/50 via-white to-white overflow-hidden relative">
              <svg 
                viewBox="0 0 800 400" 
                className="w-full h-full max-h-[500px]"
                onMouseLeave={() => setHoveredId(null)}
              >
                <defs>
                  <filter id="eyeGlow">
                    <feGaussianBlur stdDeviation="3" result="blur"/>
                    <feComposite in="SourceGraphic" in2="blur" operator="over"/>
                  </filter>
                  <linearGradient id="lightBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0.8" />
                  </linearGradient>
                </defs>

                {/* Grid Background (Subtle) */}
                <g className="opacity-[0.03] pointer-events-none">
                  {[...Array(20)].map((_, i) => (
                    <line key={`v-${i}`} x1={i * 40} y1="0" x2={i * 40} y2="400" stroke="#000" />
                  ))}
                  {[...Array(10)].map((_, i) => (
                    <line key={`h-${i}`} x1="0" y1={i * 40} x2="800" y2={i * 40} stroke="#000" />
                  ))}
                </g>

                {/* Light Ray System */}
                <g className="light-rays">
                  <motion.path 
                    d="M 50,150 L 210,150 L 240,150 L 420,200"
                    stroke="url(#lightBeam)"
                    strokeWidth={Math.max(2, state.lightIntensity / 12)}
                    fill="none"
                    animate={{ strokeDasharray: ["0, 1000", "1000, 0"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                   <motion.path 
                    d="M 50,250 L 210,250 L 240,250 L 420,200"
                    stroke="url(#lightBeam)"
                    strokeWidth={Math.max(2, state.lightIntensity / 12)}
                    fill="none"
                    animate={{ strokeDasharray: ["0, 1000", "1000, 0"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                  <line x1="50" y1="200" x2="210" y2="200" stroke="#818cf8" strokeWidth="1" strokeDasharray="4 4" opacity="0.3" />
                </g>

                {/* Anatomy Layer */}
                <g style={{ filter: 'url(#eyeGlow)' }}>
                  {/* Sclera & Inner Circle */}
                  <circle cx="300" cy="200" r="140" className="fill-white stroke-gray-100 stroke-1" />
                  
                  {/* Retina Arc */}
                  <path 
                    d="M 215,105 A 130,130 0 1 1 215,295" 
                    fill="none" 
                    strokeWidth="10"
                    className={cn(
                      "transition-all duration-300 cursor-pointer",
                      hoveredId === 'retina' ? 'stroke-indigo-500 scale-105' : 'stroke-rose-100'
                    )}
                    onMouseEnter={() => setHoveredId('retina')}
                    onClick={() => handleStructureClick('retina')}
                  />

                  {/* Fovea Point */}
                  <circle 
                    cx="430" cy="200" r="18" 
                    className={cn(
                      "fill-orange-400 stroke-white stroke-2 cursor-pointer transition-all",
                      state.pathology === 'retinal_degeneration' ? "fill-gray-300" : "animate-pulse"
                    )}
                    onMouseEnter={() => setHoveredId('fovea')}
                    onClick={() => handleStructureClick('fovea')}
                  />

                  {/* Vitreous Chamber */}
                  <circle 
                    cx="300" cy="200" r="125" 
                    className="fill-indigo-50/10 cursor-pointer" 
                    onMouseEnter={() => setHoveredId('vitreous')} 
                    onClick={() => handleStructureClick('vitreous')} 
                  />

                  {/* Lens */}
                  <ellipse 
                    cx="240" cy="200" 
                    rx={lensCurve} ry="55" 
                    className={cn(
                      "fill-white stroke-2 cursor-pointer transition-all duration-500",
                      hoveredId === 'lens' ? 'stroke-indigo-500 brightness-110' : 'stroke-indigo-200',
                      state.pathology === 'cataract' && "fill-gray-50 opacity-90 stroke-gray-300"
                    )}
                    onMouseEnter={() => setHoveredId('lens')}
                    onClick={() => handleStructureClick('lens')}
                  />

                  {/* Iris & Pupil Space */}
                  <g className="cursor-pointer" onMouseEnter={() => setHoveredId('iris')} onClick={() => handleStructureClick('iris')}>
                    <rect x="215" y="100" width="12" height="85" rx="6" className="fill-indigo-900" />
                    <rect x="215" y="215" width="12" height="85" rx="6" className="fill-indigo-900" />
                  </g>

                  {/* Cornea Dome */}
                  <path 
                    d="M 180,135 A 80,80 0 0 1 180,265" 
                    fill="none" 
                    strokeWidth="8"
                    className={cn(
                      "stroke-indigo-100 cursor-pointer transition-colors",
                      hoveredId === 'cornea' && 'stroke-indigo-400'
                    )}
                    onMouseEnter={() => setHoveredId('cornea')}
                    onClick={() => handleStructureClick('cornea')}
                  />
                  
                  {/* Optic Nerve Root */}
                  <path 
                    d="M 440,200 L 580,200" 
                    strokeWidth="32" 
                    className={cn(
                      "stroke-orange-50 cursor-pointer transition-colors",
                      hoveredId === 'optic_nerve' ? 'stroke-indigo-100' : 'stroke-orange-50'
                    )}
                    onMouseEnter={() => setHoveredId('optic_nerve')}
                    onClick={() => handleStructureClick('optic_nerve')}
                  />
                </g>

                {/* Impulse Propagation Animations */}
                {state.isRunning && (
                  <g>
                    {[0,1,2,3].map(i => (
                      <motion.circle
                        key={`nerve-impulse-${i}`}
                        cx="430" cy="200" r="5"
                        fill="#6366f1"
                        initial={{ cx: 430, opacity: 0 }}
                        animate={{ cx: 620, opacity: [0, 1, 1, 0] }}
                        transition={{ 
                          duration: 2, 
                          delay: i * 0.5, 
                          repeat: Infinity, 
                          ease: "easeInOut" 
                        }}
                      />
                    ))}
                  </g>
                )}

                {/* CNS / Brain Abstraction */}
                <g transform="translate(620, 100)">
                    <rect width="160" height="200" rx="40" className="fill-gray-50 stroke-gray-200 stroke-1" />
                    <foreignObject x="0" y="0" width="160" height="200">
                      <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                        <div className={cn(
                          "w-16 h-16 rounded-full flex items-center justify-center transition-all duration-1000 shadow-sm",
                          state.isRunning ? "bg-indigo-600 text-white animate-pulse" : "bg-gray-100 text-gray-400"
                        )}>
                          <Brain size={32} />
                        </div>
                        <div className="text-center">
                          <p className="text-[10px] font-black uppercase tracking-tighter text-gray-800">Visual Cortex</p>
                          <div className="flex gap-1 justify-center mt-2">
                             {[1,2,3].map(d => (
                               <motion.div 
                                 key={d}
                                 animate={{ scaleY: state.isRunning ? [1, 2, 1] : 1 }}
                                 transition={{ duration: 0.5, delay: d * 0.2, repeat: Infinity }}
                                 className="w-1.5 h-3 bg-indigo-300 rounded-full"
                               />
                             ))}
                          </div>
                        </div>
                      </div>
                    </foreignObject>
                </g>

                {/* High Contrast Pathology Markers */}
                <AnimatePresence>
                  {state.pathology !== 'none' && (
                    <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <circle cx={focalPointX} cy="200" r="6" fill="#f43f5e" className="animate-ping" />
                      <circle cx={focalPointX} cy="200" r="3" fill="#f43f5e" />
                    </motion.g>
                  )}
                </AnimatePresence>
              </svg>
            </div>

            {/* Instruction Footer Bar */}
            <div className="px-8 py-5 bg-gray-900 border-t border-white/5 flex items-center justify-between">
              <div className="flex gap-8">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-lg bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                  <span className="text-[11px] font-black text-white uppercase tracking-widest italic">Інтерактивна модель</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-lg bg-zinc-800 border border-white/10" />
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Hover: Анатомія</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-indigo-400 font-black text-xs group cursor-pointer hover:text-indigo-300 transition-colors">
                <span className="uppercase tracking-[0.2em]">Live Simulation Engine v2.0</span>
                <ChevronRight size={18} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>

          {/* Analytics Dashboards */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="font-black text-xs uppercase tracking-widest text-indigo-900">Біоритми Фоторецепторів</h3>
                  <p className="text-[10px] text-gray-400 font-medium mt-1">Activity per ms / signal resolution</p>
                </div>
                <div className="flex gap-4">
                   <div className="flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-indigo-500" />
                     <span className="text-[9px] font-bold uppercase text-gray-500">Сигнал</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-indigo-200" />
                     <span className="text-[9px] font-bold uppercase text-gray-500">Шум</span>
                   </div>
                </div>
              </div>
              <div className="flex-1 min-h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dataPoints}>
                    <defs>
                      <linearGradient id="actArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={[0, 150]} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Area type="monotone" dataKey="activity" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#actArea)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-gray-100 flex flex-col min-h-[300px]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="font-black text-xs uppercase tracking-widest text-emerald-900">Нейронна Провідність</h3>
                  <p className="text-[10px] text-gray-400 font-medium mt-1">Conduction speed vs accuracy</p>
                </div>
                <div className="p-2 bg-emerald-50 rounded-xl">
                  <Activity size={20} className="text-emerald-500" />
                </div>
              </div>
              <div className="flex-1 min-h-[150px]">
                 <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataPoints}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={[0, 150]} />
                    <Line 
                      type="stepAfter" 
                      dataKey="signal" 
                      stroke="#10b981" 
                      strokeWidth={4} 
                      dot={false} 
                      isAnimationActive={false} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        {/* Right Sidebar: Gamification / Status */}
        <aside className="lg:w-80 flex flex-col gap-6 shrink-0 order-3">
          
          {/* Mission System (High Contrast) */}
          <div className="bg-gray-900 rounded-[2rem] p-8 shadow-2xl text-white relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl" />
            <div className="flex items-center gap-3 mb-8 relative">
              <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
                <Trophy size={18} className="text-yellow-400" />
              </div>
              <h2 className="font-black text-sm uppercase tracking-[0.1em]">STEM Завдання</h2>
            </div>
            
            <div className="space-y-4 relative">
              {missions.map(m => (
                <motion.div 
                  key={m.id} 
                  whileHover={{ x: 5 }}
                  className={cn(
                  "p-5 rounded-2xl border transition-all cursor-pointer group",
                  m.completed ? "bg-white/10 border-white/20" : "bg-zinc-800 border-white/5 hover:border-indigo-500/50"
                )}>
                  <div className="flex items-center justify-between mb-3 text-[9px] font-black uppercase tracking-[0.2em]">
                    <span className="text-indigo-400">Mission Alpha</span>
                    {m.completed ? (
                      <span className="text-emerald-400 px-2 py-0.5 bg-emerald-400/10 rounded-full">Completed</span>
                    ) : (
                      <span className="text-orange-400">Locked</span>
                    )}
                  </div>
                  <h3 className="font-black text-xs mb-2 group-hover:text-indigo-400 transition-colors uppercase italic tracking-tight">{m.title}</h3>
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-medium">{m.description}</p>
                </motion.div>
              ))}
            </div>
            
            <button className="mt-8 w-full py-4 bg-white text-gray-900 rounded-2xl font-black text-[10px] tracking-[0.2em] uppercase hover:bg-indigo-50 transition-all shadow-lg active:scale-95 shadow-indigo-500/10">
              Всі результати
            </button>
          </div>

          {/* Scenario Vision Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-xl border border-gray-100 flex flex-col gap-6">
             <div className="flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <Target size={16} className="text-indigo-600" />
                 <h3 className="font-black text-[10px] text-indigo-900 uppercase tracking-widest">Візуалізація сприйняття</h3>
               </div>
               <Glasses size={14} className="text-gray-300" />
             </div>
            
            <div className="aspect-[4/3] bg-zinc-900 rounded-3xl overflow-hidden relative group shadow-inner">
              <img 
                src="https://picsum.photos/seed/vision_test/400/300" 
                alt="Patient Vision" 
                className={cn(
                  "w-full h-full object-cover transition-all duration-1000",
                  state.pathology === 'myopia' && "blur-lg",
                  state.pathology === 'hyperopia' && "blur-md scale-95",
                  state.pathology === 'cataract' && "blur-2xl contrast-75 brightness-125 saturate-50",
                  state.pathology === 'glaucoma' && "contrast-200 brightness-50 px-8 py-8 rounded-[100%]",
                  state.pathology === 'astigmatism' && "blur-[2px] scale-x-150 skew-x-3",
                  state.pathology === 'color_blindness' && "grayscale contrast-125",
                  state.pathology === 'retinal_degeneration' && "brightness-75 contrast-125",
                  state.pathology === 'none' && "group-hover:scale-105"
                )}
                referrerPolicy="no-referrer"
              />
              {state.pathology === 'retinal_degeneration' && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 bg-black/95 rounded-full blur-3xl opacity-90 shadow-[0_0_60px_black]" />
                </div>
              )}
              {/* Overlay Label */}
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
                <span className="text-[8px] font-black text-white uppercase tracking-[0.2em]">Симуляція зору</span>
              </div>
            </div>

            <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50">
               <p className="text-[10px] text-indigo-800 leading-relaxed font-bold italic">
                 {state.pathology === 'none' 
                    ? "Зображення фокусується чітко на центральній ямці сітківки." 
                    : getPathologyDescription(state.pathology) + ": моделювання оптичних спотворень."}
               </p>
            </div>
          </div>

          {/* Activity Log (Sleek) */}
          <div className="bg-white rounded-[2rem] p-6 shadow-sm flex flex-col flex-1 border border-gray-100 overflow-hidden min-h-[150px]">
             <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-gray-900">
                <History size={16} className="text-gray-400" />
                <h2 className="font-black text-[10px] uppercase tracking-widest text-gray-500">Lab Log</h2>
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            </div>
            <div className="space-y-4 overflow-y-auto max-h-[150px] pr-2 custom-scrollbar">
              {[
                { time: '14:22', text: 'Зміна параметрів: '+getPathologyDescription(state.pathology) },
                { time: '14:21', text: 'Яскравість змінена до '+state.lightIntensity+'%' },
                { time: '14:20', text: 'Запуск нейронної мережі' },
              ].map((log, i) => (
                <div key={i} className="flex gap-4 items-start group">
                  <span className="text-[9px] text-gray-300 font-mono pt-0.5 tracking-tighter shrink-0">{log.time}</span>
                  <p className="text-[10px] text-gray-500 font-bold leading-tight group-hover:text-indigo-600 transition-colors">{log.text}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>

      </main>

      {/* Experimental Footer */}
      <footer className="p-6 text-center">
        <div className="inline-flex items-center gap-4 bg-white px-6 py-2 rounded-full border border-gray-100 shadow-sm">
           <span className="text-[10px] font-black text-gray-900 tracking-widest uppercase">STEM-Sim System</span>
           <div className="w-px h-3 bg-gray-200" />
           <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest italic">Україна • 2026 • Лабораторія Фізіології</span>
        </div>
      </footer>

      {/* Modals */}
      {activeStructure && (
        <InfoModal structure={activeStructure} onClose={() => setActiveStructure(null)} />
      )}
    </div>
  );
}
