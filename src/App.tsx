import React, { useState, useRef } from 'react';
import CanvasDraw from 'react-canvas-draw';
import { motion, AnimatePresence } from 'motion/react';
import { 
  SquarePen, 
  Eraser, 
  RefreshCw, 
  BrainCircuit, 
  ChevronRight,
  Info,
  Layers,
  Zap
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [prediction, setPrediction] = useState<string | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const canvasRef = useRef<CanvasDraw>(null);

  const handlePredict = async () => {
    if (!canvasRef.current) return;
    
    setIsPredicting(true);
    try {
      // Get the drawing as a data URL (base64)
      // canvasRef.current.getDataURL() gives the full image including background
      // We want the image from the actual canvas
      const canvas = canvasRef.current.canvasContainer.childNodes[1] as HTMLCanvasElement;
      const image = canvas.toDataURL('image/png');

      const response = await fetch('/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image }),
      });

      if (!response.ok) throw new Error('Prediction failed');

      const data = await response.json();
      setPrediction(data.prediction);
      setConfidence(data.confidence);
    } catch (error) {
      console.error('Error predicting:', error);
    } finally {
      setIsPredicting(false);
    }
  };

  const handleClear = () => {
    canvasRef.current?.clear();
    setPrediction(null);
    setConfidence(null);
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-[#141414] p-2 rounded-sm">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-mono text-xl font-bold tracking-tighter uppercase">AlphaDetect.ML</h1>
            <p className="text-[10px] font-mono opacity-50 uppercase tracking-widest">Neural System v1.0.4</p>
          </div>
        </div>
        <div className="hidden md:flex gap-8">
          <div className="flex flex-col items-end">
            <span className="text-[9px] uppercase font-bold opacity-40">Status</span>
            <span className="text-xs font-mono flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Engine Online
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] uppercase font-bold opacity-40">Model</span>
            <span className="text-xs font-mono uppercase">MLP-Classifier (SkLearn)</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
        {/* Left Column: Canvas */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#141414] p-2 relative shadow-[4px_4px_0px_0px_#141414]">
            <div className="absolute top-0 right-0 p-4 z-10 flex gap-2">
              <button 
                onClick={handleClear}
                className="p-2 bg-white border border-[#141414] hover:bg-[#141414] hover:text-white transition-colors"
                title="Clear Canvas"
              >
                <RefreshCw size={18} />
              </button>
            </div>
            
            <div className="aspect-square bg-[#FAFAFA] flex items-center justify-center overflow-hidden border border-dashed border-[#141414]/20">
              <CanvasDraw
                ref={canvasRef}
                brushColor="#141414"
                brushRadius={12}
                lazyRadius={0}
                canvasWidth={500}
                canvasHeight={500}
                className="cursor-crosshair w-full h-full max-w-full max-h-full"
                backgroundColor="transparent"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <button
              onClick={handlePredict}
              disabled={isPredicting}
              className="flex-1 bg-[#141414] text-white py-4 font-mono uppercase font-bold flex items-center justify-center gap-3 hover:translate-x-1 hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_#888] active:shadow-none active:translate-0 border border-[#141414]"
            >
              {isPredicting ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  Analyzing Pattern...
                </>
              ) : (
                <>
                  Process Signal
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Results & Info */}
        <div className="lg:col-span-5 space-y-8">
          {/* Prediction Card */}
          <div className="bg-white border border-[#141414] p-8 shadow-[8px_8px_0px_0px_#141414] flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#141414]" />
            
            <AnimatePresence mode="wait">
              {prediction ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center"
                >
                  <p className="text-[10px] font-mono uppercase tracking-[0.3em] mb-4 opacity-50">Signal Detected</p>
                  <h2 className="text-[12rem] font-bold leading-none tracking-tighter transition-all">
                    {prediction}
                  </h2>
                  <div className="mt-8">
                    <div className="w-48 h-2 bg-gray-100 border border-[#141414] mx-auto overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(confidence || 0) * 100}%` }}
                        className="h-full bg-[#141414]"
                      />
                    </div>
                    <p className="font-mono text-xs mt-2 uppercase">
                      Confidence: {((confidence || 0) * 100).toFixed(2)}%
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center space-y-4"
                >
                  <div className="w-24 h-24 border-2 border-dashed border-[#141414]/20 rounded-full flex items-center justify-center mx-auto">
                    <SquarePen className="opacity-20" size={32} />
                  </div>
                  <p className="font-mono text-sm uppercase opacity-40">Awaiting Signal Input</p>
                  <p className="text-[10px] max-w-[200px] mx-auto opacity-30 italic">
                    Draw an English alphabet character inside the hardware module to begin detection.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Technical Specs */}
          <div className="space-y-4">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <Layers size={14} /> System Parameters
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Architecture', val: 'MLP / 28x28' },
                { label: 'Classes', val: '26 (A-Z)' },
                { label: 'Dataset', val: 'EMNIST Letters' },
                { label: 'Engine', val: 'Linear SGD' }
              ].map((spec, i) => (
                <div key={i} className="border border-[#141414]/10 p-3 bg-white/30">
                  <p className="text-[8px] uppercase font-bold opacity-40">{spec.label}</p>
                  <p className="text-xs font-mono font-bold uppercase">{spec.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* About Section */}
          <div className="p-4 border border-[#141414] bg-yellow-50/50 space-y-3">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              <h4 className="font-mono text-[10px] font-bold uppercase">Theory of Operation</h4>
            </div>
            <p className="text-[11px] leading-relaxed opacity-70 italic font-mono">
              The system utilizes a Multi-layer Perceptron (MLP) neural network trained on the EMNIST database. 
              The input vector is extracted from the drawing matrix, normalized to 28x28 grayscale, 
              and processed through the hidden layer architecture using stochastic gradient descent.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-[#141414] p-8 flex flex-col md:flex-row justify-between items-center gap-4 opacity-50">
        <p className="text-[10px] uppercase font-mono tracking-widest">
          © 2026 ALPHADETECT CORE LABS. ALL CHARACTER RECOGNITION IS ESTIMATED.
        </p>
        <div className="flex gap-6">
          <span className="text-[10px] uppercase font-mono">Build: Stable-411</span>
          <span className="text-[10px] uppercase font-mono">Lat: 4ms SYNC</span>
        </div>
      </footer>
    </div>
  );
}

