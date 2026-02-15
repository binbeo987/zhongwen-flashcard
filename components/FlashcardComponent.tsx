
import React, { useState } from 'react';
import { Flashcard } from '../types';
import { playPronunciation } from '../services/geminiService';

interface FlashcardProps {
  card: Flashcard;
  onMastered: () => void;
  onNext: () => void;
}

const FlashcardComponent: React.FC<FlashcardProps> = ({ card, onMastered, onNext }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleFlip = () => setIsFlipped(!isFlipped);

  const handlePlayAudio = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(true);
    await playPronunciation(card.hanzi);
    setIsPlaying(false);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div 
        className="relative h-96 w-full perspective cursor-pointer"
        onClick={handleFlip}
      >
        <div className={`relative w-full h-full flip-card-inner shadow-2xl rounded-3xl ${isFlipped ? 'flipped' : ''}`}>
          {/* Front */}
          <div className="flip-card-front bg-white border-2 border-red-50 p-8 flex flex-col items-center justify-center rounded-3xl">
            <span className="text-red-500 font-bold mb-4 tracking-widest">{card.level}</span>
            <h2 className="chinese-text text-8xl font-bold mb-6 text-gray-800">{card.hanzi}</h2>
            <p className="text-2xl text-gray-500 font-medium">{card.pinyin}</p>
            
            <button 
              onClick={handlePlayAudio}
              disabled={isPlaying}
              className="mt-8 p-4 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            >
              {isPlaying ? (
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                </svg>
              )}
            </button>
            <p className="mt-auto text-gray-400 text-sm italic">Bấm để lật mặt sau</p>
          </div>

          {/* Back */}
          <div className="flip-card-back bg-red-600 border-2 border-red-700 p-8 flex flex-col items-center justify-center text-white rounded-3xl">
            <h3 className="text-3xl font-bold mb-4">{card.meaning}</h3>
            <div className="w-full h-px bg-red-400 my-6 opacity-30" />
            
            <div className="text-center">
              <p className="chinese-text text-xl mb-2 opacity-90">{card.example}</p>
              <p className="text-sm opacity-75">{card.exampleMeaning}</p>
            </div>

            <div className="mt-auto flex gap-4 w-full">
              <button 
                onClick={(e) => { e.stopPropagation(); onNext(); setIsFlipped(false); }}
                className="flex-1 py-3 px-4 bg-red-700 hover:bg-red-800 rounded-xl transition-colors font-semibold"
              >
                Tiếp theo
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onMastered(); setIsFlipped(false); }}
                className="flex-1 py-3 px-4 bg-white text-red-600 hover:bg-gray-100 rounded-xl transition-colors font-semibold shadow-lg"
              >
                Đã thuộc
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardComponent;
