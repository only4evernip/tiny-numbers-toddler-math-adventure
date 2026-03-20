/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  ArrowLeft, 
  ArrowRight, 
  Volume2, 
  Home, 
  Star, 
  RotateCcw,
  CheckCircle2,
  Trophy,
  Plus,
  Minus,
  Hash,
  Shapes
} from 'lucide-react';

// --- Types & Constants ---

type GameMode = 'welcome' | 'menu' | 'learn' | 'count' | 'math';

interface NumberData {
  value: number;
  word: string;
  emoji: string;
  color: string;
}

const NUMBERS: NumberData[] = [
  { value: 1, word: 'One', emoji: '🍎', color: 'bg-red-400' },
  { value: 2, word: 'Two', emoji: '🍊', color: 'bg-orange-400' },
  { value: 3, word: 'Three', emoji: '🍋', color: 'bg-yellow-400' },
  { value: 4, word: 'Four', emoji: '🥦', color: 'bg-green-400' },
  { value: 5, word: 'Five', emoji: '🫐', color: 'bg-blue-400' },
  { value: 6, word: 'Six', emoji: '🍇', color: 'bg-purple-400' },
  { value: 7, word: 'Seven', emoji: '🌸', color: 'bg-pink-400' },
  { value: 8, word: 'Eight', emoji: '🍒', color: 'bg-rose-400' },
  { value: 9, word: 'Nine', emoji: '🥝', color: 'bg-lime-400' },
  { value: 10, word: 'Ten', emoji: '🍓', color: 'bg-red-500' },
  { value: 11, word: 'Eleven', emoji: '🎈', color: 'bg-sky-400' },
  { value: 12, word: 'Twelve', emoji: '🎁', color: 'bg-indigo-400' },
  { value: 13, word: 'Thirteen', emoji: '🧸', color: 'bg-amber-400' },
  { value: 14, word: 'Fourteen', emoji: '🚗', color: 'bg-cyan-400' },
  { value: 15, word: 'Fifteen', emoji: '🚀', color: 'bg-violet-400' },
  { value: 16, word: 'Sixteen', emoji: '🍦', color: 'bg-fuchsia-400' },
  { value: 17, word: 'Seventeen', emoji: '🍩', color: 'bg-emerald-400' },
  { value: 18, word: 'Eighteen', emoji: '🍕', color: 'bg-orange-500' },
  { value: 19, word: 'Nineteen', emoji: '🍔', color: 'bg-yellow-500' },
  { value: 20, word: 'Twenty', emoji: '💎', color: 'bg-blue-500' },
];

const PRAISE_PHRASES = [
  "Great job!",
  "You got it!",
  "Amazing!",
  "Wonderful!",
  "You're so smart!",
  "Keep going!",
  "Fantastic!",
  "Super star!"
];

// --- Helper Components ---

const Button = ({ 
  onClick, 
  children, 
  className = "", 
  variant = "primary",
  disabled = false,
  ...props 
}: { 
  onClick: () => void; 
  children: React.ReactNode; 
  className?: string;
  variant?: "primary" | "secondary" | "accent" | "danger";
  disabled?: boolean;
  key?: React.Key;
}) => {
  const variants = {
    primary: "bg-white text-blue-600 hover:bg-blue-50 shadow-lg",
    secondary: "bg-blue-500 text-white hover:bg-blue-600 shadow-lg",
    accent: "bg-yellow-400 text-yellow-900 hover:bg-yellow-500 shadow-lg",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`px-8 py-4 rounded-3xl font-bold text-2xl transition-colors flex items-center justify-center gap-3 ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </motion.button>
  );
};

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white/90 backdrop-blur-sm rounded-[3rem] p-8 shadow-2xl border-4 border-white/50 ${className}`}>
    {children}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [mode, setMode] = useState<GameMode>('welcome');
  const [currentNumIndex, setCurrentNumIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [question, setQuestion] = useState<{
    type: 'count' | 'add' | 'sub';
    items: number;
    val1?: number;
    val2?: number;
    options: number[];
    answer: number;
  } | null>(null);

  // --- Speech Synthesis ---
  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      utterance.pitch = 1.2; // Higher pitch for child-friendly feel
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  // --- Game Logic ---

  const generateQuestion = useCallback((type: 'count' | 'add' | 'sub') => {
    let answer = 0;
    let val1 = 0;
    let val2 = 0;
    let options: number[] = [];

    if (type === 'count') {
      answer = Math.floor(Math.random() * 10) + 1;
    } else if (type === 'add') {
      val1 = Math.floor(Math.random() * 5) + 1;
      val2 = Math.floor(Math.random() * 4) + 1;
      answer = val1 + val2;
    } else {
      val1 = Math.floor(Math.random() * 6) + 4;
      val2 = Math.floor(Math.random() * (val1 - 1)) + 1;
      answer = val1 - val2;
    }

    // Generate 3 unique options including the answer
    options = [answer];
    while (options.length < 3) {
      const rand = Math.max(1, answer + (Math.floor(Math.random() * 5) - 2));
      if (!options.includes(rand)) options.push(rand);
    }
    options.sort(() => Math.random() - 0.5);

    setQuestion({ type, items: answer, val1, val2, options, answer });
    
    // Speak the prompt
    if (type === 'count') speak("How many?");
    else if (type === 'add') speak(`${val1} plus ${val2} equals?`);
    else speak(`${val1} minus ${val2} equals?`);
  }, [speak]);

  const handleAnswer = (choice: number) => {
    if (question && choice === question.answer) {
      setScore(s => s + 1);
      const praise = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
      speak(praise);
      setShowCelebration(true);
      setTimeout(() => {
        setShowCelebration(false);
        generateQuestion(question.type);
      }, 2000);
    } else {
      speak("Let's try again!");
    }
  };

  // --- Screens ---

  const WelcomeScreen = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="flex flex-col items-center justify-center h-full text-center p-6"
    >
      <motion.div
        animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="text-9xl mb-8"
      >
        🎨
      </motion.div>
      <h1 className="text-6xl md:text-8xl font-black text-white drop-shadow-lg mb-4 tracking-tight">
        Tiny Numbers
      </h1>
      <p className="text-2xl md:text-3xl text-blue-100 font-medium mb-12 max-w-md">
        Fun math adventure for little explorers!
      </p>
      <Button onClick={() => { setMode('menu'); speak("Let's play!"); }} variant="accent" className="scale-125">
        <Play className="fill-current" /> START
      </Button>
    </motion.div>
  );

  const MenuScreen = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 h-full items-center max-w-6xl mx-auto">
      <Card className="flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer" >
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-6">
          <Hash className="w-12 h-12 text-blue-500" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Learn</h2>
        <p className="text-gray-500 mb-8">Meet the numbers 1 to 20!</p>
        <Button onClick={() => { setMode('learn'); speak("Let's learn numbers!"); }} variant="secondary" className="w-full">
          Go!
        </Button>
      </Card>

      <Card className="flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <Shapes className="w-12 h-12 text-green-500" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Count</h2>
        <p className="text-gray-500 mb-8">How many can you see?</p>
        <Button onClick={() => { setMode('count'); generateQuestion('count'); }} variant="secondary" className="w-full bg-green-500 hover:bg-green-600">
          Go!
        </Button>
      </Card>

      <Card className="flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer">
        <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mb-6">
          <Plus className="w-12 h-12 text-purple-500" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Math</h2>
        <p className="text-gray-500 mb-8">Adding and subtracting!</p>
        <Button onClick={() => { setMode('math'); generateQuestion('add'); }} variant="secondary" className="w-full bg-purple-500 hover:bg-purple-600">
          Go!
        </Button>
      </Card>
    </div>
  );

  const LearnMode = () => {
    const num = NUMBERS[currentNumIndex];
    
    useEffect(() => {
      speak(`${num.value}. ${num.word}`);
    }, [currentNumIndex, num.value, num.word, speak]);

    return (
      <div className="flex flex-col h-full p-4 md:p-8">
        <div className="flex justify-between items-center mb-4">
          <Button onClick={() => setMode('menu')} variant="primary" className="px-4 py-2 text-lg">
            <Home size={24} />
          </Button>
          <div className="flex gap-2">
            {NUMBERS.map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full ${i === currentNumIndex ? 'bg-white' : 'bg-white/30'}`} />
            ))}
          </div>
        </div>

        <Card className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">
          <motion.div 
            key={num.value}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className={`text-[12rem] md:text-[16rem] font-black leading-none mb-2 ${num.color.replace('bg-', 'text-')}`}>
              {num.value}
            </div>
            <div className="text-5xl md:text-6xl font-bold text-gray-700 mb-8 uppercase tracking-widest">
              {num.word}
            </div>
            
            <div className="grid grid-cols-5 gap-4 md:gap-6 bg-blue-50/50 p-6 rounded-[2rem] border-2 border-blue-100/50">
              {Array.from({ length: num.value }).map((_, i) => (
                <motion.div 
                  key={i}
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: i * 0.03 
                  }}
                  className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center bg-white rounded-2xl shadow-sm border border-blue-50"
                >
                  <span className="text-4xl md:text-5xl">
                    {num.emoji}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="absolute bottom-8 left-8 right-8 flex justify-between items-center">
            <Button 
              onClick={() => setCurrentNumIndex(i => Math.max(0, i - 1))}
              disabled={currentNumIndex === 0}
              variant="secondary"
              className="rounded-full p-6"
            >
              <ArrowLeft size={32} />
            </Button>
            
            <Button 
              onClick={() => speak(num.word)}
              variant="accent"
              className="rounded-full p-6"
            >
              <Volume2 size={32} />
            </Button>

            <Button 
              onClick={() => {
                if (currentNumIndex < NUMBERS.length - 1) {
                  setCurrentNumIndex(i => i + 1);
                } else {
                  setMode('menu');
                  speak("You finished all the numbers!");
                }
              }}
              variant="secondary"
              className="rounded-full p-6"
            >
              <ArrowRight size={32} />
            </Button>
          </div>
        </Card>
      </div>
    );
  };

  const CountMode = () => {
    if (!question) return null;
    const emoji = NUMBERS[Math.floor(Math.random() * NUMBERS.length)].emoji;

    return (
      <div className="flex flex-col h-full p-4 md:p-8">
        <div className="flex justify-between items-center mb-4">
          <Button onClick={() => setMode('menu')} variant="primary" className="px-4 py-2 text-lg">
            <Home size={24} />
          </Button>
          <div className="bg-white/30 px-6 py-2 rounded-full text-white font-bold text-xl flex items-center gap-2">
            <Star className="fill-yellow-400 text-yellow-400" /> {score}
          </div>
        </div>

        <Card className="flex-1 flex flex-col items-center justify-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-12">How many?</h2>
          
          <div className="grid grid-cols-5 gap-6 mb-16 bg-blue-50/50 p-8 rounded-[3rem] border-2 border-blue-100/50">
            {Array.from({ length: question.items }).map((_, i) => (
              <motion.div 
                key={i}
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                className="w-20 h-20 md:w-24 md:h-24 flex items-center justify-center bg-white rounded-3xl shadow-sm border border-blue-50"
              >
                <span className="text-6xl md:text-7xl">
                  {emoji}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="flex gap-6">
            {question.options.map((opt, i) => (
              <Button 
                key={i} 
                onClick={() => handleAnswer(opt)}
                variant="secondary"
                className="w-32 h-32 text-5xl rounded-3xl"
              >
                {opt}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    );
  };

  const MathMode = () => {
    if (!question) return null;
    const emoji = "🍎"; // Consistent emoji for math to avoid confusion

    return (
      <div className="flex flex-col h-full p-4 md:p-8">
        <div className="flex justify-between items-center mb-4">
          <Button onClick={() => setMode('menu')} variant="primary" className="px-4 py-2 text-lg">
            <Home size={24} />
          </Button>
          <div className="flex gap-4">
            <Button 
              onClick={() => generateQuestion('add')} 
              variant={question.type === 'add' ? 'accent' : 'secondary'}
              className="px-6 py-2 text-xl"
            >
              <Plus size={24} />
            </Button>
            <Button 
              onClick={() => generateQuestion('sub')} 
              variant={question.type === 'sub' ? 'accent' : 'secondary'}
              className="px-6 py-2 text-xl"
            >
              <Minus size={24} />
            </Button>
          </div>
        </div>

        <Card className="flex-1 flex flex-col items-center justify-center">
          <div className="flex items-center gap-8 mb-12 text-7xl md:text-9xl font-black text-gray-800">
            <span>{question.val1}</span>
            <span className="text-blue-500">{question.type === 'add' ? '+' : '-'}</span>
            <span>{question.val2}</span>
            <span className="text-blue-500">=</span>
            <span className="text-blue-200">?</span>
          </div>

          <div className="flex gap-12 mb-16 items-center">
            <div className="grid grid-cols-3 gap-2 bg-blue-50/30 p-4 rounded-2xl">
              {Array.from({ length: question.val1 || 0 }).map((_, i) => (
                <motion.span 
                  key={i} 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-4xl"
                >
                  {emoji}
                </motion.span>
              ))}
            </div>
            <div className="text-5xl font-bold text-blue-400">
              {question.type === 'add' ? <Plus size={48} /> : <Minus size={48} />}
            </div>
            <div className="grid grid-cols-3 gap-2 bg-blue-50/30 p-4 rounded-2xl">
              {Array.from({ length: question.val2 || 0 }).map((_, i) => (
                <motion.span 
                  key={i} 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-4xl"
                >
                  {emoji}
                </motion.span>
              ))}
            </div>
          </div>

          <div className="flex gap-6">
            {question.options.map((opt, i) => (
              <Button 
                key={i} 
                onClick={() => handleAnswer(opt)}
                variant="secondary"
                className="w-32 h-32 text-5xl rounded-3xl"
              >
                {opt}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-sky-300 to-indigo-400 font-sans overflow-hidden select-none">
      <AnimatePresence mode="wait">
        {mode === 'welcome' && <WelcomeScreen key="welcome" />}
        {mode === 'menu' && <MenuScreen key="menu" />}
        {mode === 'learn' && <LearnMode key="learn" />}
        {mode === 'count' && <CountMode key="count" />}
        {mode === 'math' && <MathMode key="math" />}
      </AnimatePresence>

      {/* Celebration Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-white/40 backdrop-blur-sm pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 2, opacity: 0 }}
              className="flex flex-col items-center"
            >
              <Trophy className="w-48 h-48 text-yellow-400 drop-shadow-2xl mb-4" />
              <div className="text-6xl font-black text-blue-600 drop-shadow-lg">
                AWESOME!
              </div>
              <div className="flex gap-4 mt-8">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      y: [0, -20, 0],
                      scale: [1, 1.2, 1],
                    }}
                    transition={{ 
                      duration: 0.5, 
                      repeat: Infinity, 
                      delay: i * 0.1 
                    }}
                  >
                    <Star className="w-12 h-12 text-yellow-400 fill-yellow-400" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Decorations */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-20">
        <motion.div 
          animate={{ y: [0, 100, 0], x: [0, 50, 0] }}
          transition={{ duration: 15, repeat: Infinity }}
          className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" 
        />
        <motion.div 
          animate={{ y: [0, -100, 0], x: [0, -50, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute bottom-10 right-10 w-96 h-96 bg-blue-200 rounded-full blur-3xl" 
        />
      </div>
    </div>
  );
}
