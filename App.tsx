import React, { useState, useCallback, useEffect } from 'react';
import Button from './components/Button';
import Display from './components/Display';
import { ButtonVariant, CalculatorMode, HistoryItem } from './types';
import { solveMathExpression } from './services/geminiService';

const App: React.FC = () => {
  const [currentOperand, setCurrentOperand] = useState('');
  const [previousOperand, setPreviousOperand] = useState('');
  const [operation, setOperation] = useState<string | null>(null);
  const [mode, setMode] = useState<CalculatorMode>(CalculatorMode.STANDARD);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Helpers
  const formatNumber = (num: string) => {
    if (!num) return '';
    if (isNaN(Number(num)) && mode !== CalculatorMode.AI) return num; // Return as is if simple calc mode fails to parse, but usually handled before
    // Basic formatting
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const appendNumber = (number: string) => {
    if (number === '.' && currentOperand.includes('.')) return;
    if (currentOperand === '0' && number !== '.') {
      setCurrentOperand(number);
    } else {
      setCurrentOperand(prev => prev + number);
    }
  };

  const chooseOperation = (op: string) => {
    if (currentOperand === '') return;
    if (previousOperand !== '') {
      compute();
    }
    setOperation(op);
    setPreviousOperand(currentOperand);
    setCurrentOperand('');
  };

  const clear = () => {
    setCurrentOperand('');
    setPreviousOperand('');
    setOperation(null);
    setAiExplanation('');
  };

  const deleteLast = () => {
    setCurrentOperand(prev => prev.slice(0, -1));
  };

  const compute = async () => {
    // AI Mode Logic
    if (mode === CalculatorMode.AI) {
      if (!currentOperand) return;
      setIsAiProcessing(true);
      setAiExplanation('');
      
      const resultData = await solveMathExpression(currentOperand);
      
      setIsAiProcessing(false);
      
      setHistory(prev => [{
        id: Date.now().toString(),
        expression: currentOperand,
        result: resultData.result,
        timestamp: Date.now(),
        isAi: true
      }, ...prev].slice(0, 10));

      setCurrentOperand(resultData.result);
      if (resultData.explanation) setAiExplanation(resultData.explanation);
      return;
    }

    // Standard Logic
    let computation: number;
    const prev = parseFloat(previousOperand);
    const current = parseFloat(currentOperand);
    
    if (isNaN(prev) || isNaN(current)) return;

    switch (operation) {
      case '+':
        computation = prev + current;
        break;
      case '-':
        computation = prev - current;
        break;
      case '×':
        computation = prev * current;
        break;
      case '÷':
        computation = prev / current;
        break;
      default:
        return;
    }

    const resultStr = computation.toString();
    setHistory(prev => [{
      id: Date.now().toString(),
      expression: `${previousOperand} ${operation} ${currentOperand}`,
      result: resultStr,
      timestamp: Date.now()
    }, ...prev].slice(0, 10));

    setCurrentOperand(resultStr);
    setOperation(null);
    setPreviousOperand('');
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode === CalculatorMode.AI) return; // Disable standard keyboard shortcuts in AI mode if user is typing text
      
      if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
      if (e.key === '.') appendNumber('.');
      if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); compute(); }
      if (e.key === 'Backspace') deleteLast();
      if (e.key === 'Escape') clear();
      if (e.key === '+') chooseOperation('+');
      if (e.key === '-') chooseOperation('-');
      if (e.key === '*') chooseOperation('×');
      if (e.key === '/') chooseOperation('÷');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentOperand, previousOperand, operation, mode]);

  const toggleMode = () => {
    setMode(prev => prev === CalculatorMode.STANDARD ? CalculatorMode.AI : CalculatorMode.STANDARD);
    clear();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      {/* Background Ambience */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-orange-600/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-sm bg-gray-950/80 backdrop-blur-xl border border-gray-800 rounded-[40px] shadow-2xl p-6 flex flex-col gap-4">
        
        {/* Header / Mode Switcher */}
        <div className="flex justify-between items-center px-2">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="text-gray-500 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/></svg>
          </button>
          
          <div className="flex bg-gray-900 rounded-full p-1 border border-gray-800">
            <button 
              onClick={() => { setMode(CalculatorMode.STANDARD); clear(); }}
              className={`px-4 py-1 text-xs font-semibold rounded-full transition-all ${mode === CalculatorMode.STANDARD ? 'bg-gray-700 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Standard
            </button>
            <button 
              onClick={() => { setMode(CalculatorMode.AI); clear(); }}
              className={`px-4 py-1 text-xs font-semibold rounded-full transition-all flex items-center gap-1 ${mode === CalculatorMode.AI ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
            >
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" /></svg>
              AI Math
            </button>
          </div>

          <div className="w-5" /> {/* Spacer for balance */}
        </div>

        {/* Display Area */}
        {mode === CalculatorMode.STANDARD ? (
          <Display 
            previous={`${formatNumber(previousOperand)} ${operation || ''}`} 
            current={formatNumber(currentOperand)} 
          />
        ) : (
          <div className="flex flex-col gap-2 mb-6">
            <textarea
              value={currentOperand}
              onChange={(e) => setCurrentOperand(e.target.value)}
              placeholder="Ask anything... e.g., 'Square root of 144 + 50'"
              className="w-full h-32 bg-gray-900/50 text-white p-4 rounded-3xl border border-gray-800 resize-none focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 text-lg placeholder:text-gray-600"
            />
            {aiExplanation && (
              <div className="p-3 bg-indigo-900/20 border border-indigo-500/20 rounded-xl text-indigo-200 text-sm">
                 <span className="font-bold opacity-70 block text-xs uppercase mb-1">Answer</span>
                 {aiExplanation}
              </div>
            )}
          </div>
        )}

        {/* Keypad or Action Buttons */}
        {mode === CalculatorMode.STANDARD ? (
          <div className="grid grid-cols-4 gap-3">
            <Button label="AC" onClick={clear} variant={ButtonVariant.SECONDARY} className="text-xl" />
            <Button label="C" onClick={deleteLast} variant={ButtonVariant.SECONDARY} className="text-xl" />
            <Button label="%" onClick={() => {}} variant={ButtonVariant.SECONDARY} className="text-xl" />
            <Button label="÷" onClick={() => chooseOperation('÷')} variant={ButtonVariant.PRIMARY} />
            
            <Button label="7" onClick={() => appendNumber('7')} />
            <Button label="8" onClick={() => appendNumber('8')} />
            <Button label="9" onClick={() => appendNumber('9')} />
            <Button label="×" onClick={() => chooseOperation('×')} variant={ButtonVariant.PRIMARY} />
            
            <Button label="4" onClick={() => appendNumber('4')} />
            <Button label="5" onClick={() => appendNumber('5')} />
            <Button label="6" onClick={() => appendNumber('6')} />
            <Button label="-" onClick={() => chooseOperation('-')} variant={ButtonVariant.PRIMARY} />
            
            <Button label="1" onClick={() => appendNumber('1')} />
            <Button label="2" onClick={() => appendNumber('2')} />
            <Button label="3" onClick={() => appendNumber('3')} />
            <Button label="+" onClick={() => chooseOperation('+')} variant={ButtonVariant.PRIMARY} />
            
            <Button label="0" onClick={() => appendNumber('0')} className="col-span-2" />
            <Button label="." onClick={() => appendNumber('.')} />
            <Button label="=" onClick={compute} variant={ButtonVariant.PRIMARY} />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Button 
              label={isAiProcessing ? "Solving..." : "Solve with AI"} 
              onClick={compute} 
              disabled={!currentOperand || isAiProcessing}
              variant={ButtonVariant.ACCENT}
              className="h-14 text-lg"
            />
             <Button label="Clear" onClick={clear} variant={ButtonVariant.GHOST} />
          </div>
        )}

        {/* History Overlay */}
        {showHistory && (
          <div className="absolute inset-0 bg-gray-950/95 backdrop-blur-sm z-50 rounded-[40px] p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">History</h2>
              <button onClick={() => setShowHistory(false)} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 scrollbar-hide">
              {history.length === 0 && <p className="text-gray-500 text-center mt-10">No history yet</p>}
              {history.map((item) => (
                <div key={item.id} className="p-4 bg-gray-900 rounded-2xl border border-gray-800 hover:border-gray-700 transition-colors cursor-pointer" onClick={() => {
                  setCurrentOperand(item.result);
                  setShowHistory(false);
                }}>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{new Date(item.timestamp).toLocaleTimeString()}</span>
                    {item.isAi && <span className="text-indigo-400">AI</span>}
                  </div>
                  <div className="text-gray-400 text-sm mb-1">{item.expression}</div>
                  <div className="text-white text-xl font-medium text-right">= {item.result}</div>
                </div>
              ))}
            </div>
             <button onClick={() => setHistory([])} className="mt-4 text-xs text-red-400 hover:text-red-300 text-center w-full py-2">Clear History</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;