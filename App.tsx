
import React, { useState, useEffect } from 'react';
import { HSKLevel, Flashcard } from './types';
import { generateFlashcards } from './services/geminiService';
import FlashcardComponent from './components/FlashcardComponent';

const App: React.FC = () => {
  const [level, setLevel] = useState<HSKLevel | null>(null);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [masteredCount, setMasteredCount] = useState(0);
  const [customTopic, setCustomTopic] = useState('');

  const fetchCards = async (selectedLevel: HSKLevel, topic?: string) => {
    setLoading(true);
    try {
      const data = await generateFlashcards(selectedLevel, topic);
      setCards(data);
      setCurrentIndex(0);
      setLevel(selectedLevel);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Loop or finish
      setCurrentIndex(0);
    }
  };

  const handleMastered = () => {
    setMasteredCount(prev => prev + 1);
    handleNext();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfaf7]">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-red-100 border-t-red-600 rounded-full animate-spin"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 chinese-text text-xl font-bold text-red-600">學</div>
        </div>
        <p className="mt-4 text-gray-500 font-medium">Đang chuẩn bị bộ thẻ học...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white font-bold text-xl chinese-text shadow-lg shadow-red-200">
            中
          </div>
          <div>
            <h1 className="font-bold text-gray-800 text-lg leading-none">Zhongwen</h1>
            <p className="text-xs text-gray-400 mt-0.5">Học tiếng Trung thông minh</p>
          </div>
        </div>
        {level && (
          <button 
            onClick={() => setLevel(null)}
            className="text-sm font-medium text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
          >
            Đổi cấp độ
          </button>
        )}
      </nav>

      <main className="container mx-auto px-4 max-w-4xl pt-8">
        {!level ? (
          <div className="space-y-12">
            <header className="text-center space-y-4">
              <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
                Hôm nay bạn muốn học gì?
              </h2>
              <p className="text-gray-500 max-w-lg mx-auto text-lg">
                Chọn cấp độ HSK hoặc nhập chủ đề bạn quan tâm để AI tạo bộ thẻ cá nhân hóa cho bạn.
              </p>
            </header>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[HSKLevel.HSK1, HSKLevel.HSK2, HSKLevel.HSK3, HSKLevel.HSK4, HSKLevel.HSK5, HSKLevel.HSK6].map((l) => (
                <button
                  key={l}
                  onClick={() => fetchCards(l)}
                  className="group relative bg-white p-8 rounded-2xl border border-gray-200 hover:border-red-300 hover:shadow-xl hover:shadow-red-50 transition-all text-left"
                >
                  <div className="text-red-500 font-bold mb-2 group-hover:scale-110 transition-transform origin-left">{l}</div>
                  <div className="text-gray-400 text-sm">Từ vựng thiết yếu</div>
                  <div className="absolute bottom-4 right-4 text-red-100 group-hover:text-red-500 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm4.28 10.28a.75.75 0 0 0 0-1.06l-3-3a.75.75 0 1 0-1.06 1.06l1.72 1.72H8.25a.75.75 0 0 0 0 1.5h5.69l-1.72 1.72a.75.75 0 1 0 1.06 1.06l3-3Z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>

            <div className="bg-red-50 rounded-3xl p-8 border border-red-100">
              <h3 className="text-xl font-bold text-red-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">✨</span> Chủ đề tùy chỉnh
              </h3>
              <div className="flex flex-col md:flex-row gap-3">
                <input 
                  type="text"
                  placeholder="Ví dụ: Gọi món ăn, Du lịch Bắc Kinh, Kinh doanh..."
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="flex-1 px-6 py-4 rounded-xl border border-red-200 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none text-gray-700 shadow-inner"
                />
                <button 
                  onClick={() => fetchCards(HSKLevel.CUSTOM, customTopic)}
                  disabled={!customTopic.trim()}
                  className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-200 disabled:opacity-50"
                >
                  Tạo thẻ AI
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Session Info */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 font-bold text-lg">
                  {Math.round(((currentIndex + 1) / cards.length) * 100)}%
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{level}</h3>
                  <p className="text-sm text-gray-500">Thẻ {currentIndex + 1} của {cards.length}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-semibold border border-green-100">
                  🔥 Đã thuộc: {masteredCount}
                </div>
                <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-semibold border border-blue-100">
                  📚 Đang học: {cards.length - masteredCount}
                </div>
              </div>
            </div>

            {/* Flashcard Area */}
            {cards.length > 0 && (
              <FlashcardComponent 
                card={cards[currentIndex]} 
                onNext={handleNext}
                onMastered={handleMastered}
              />
            )}

            {/* Navigation Controls */}
            <div className="flex items-center justify-center gap-6 pt-4">
               <button 
                onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="p-4 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm disabled:opacity-30 disabled:hover:text-gray-400"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                </svg>
              </button>
              
              <div className="flex gap-1">
                {cards.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === currentIndex ? 'w-8 bg-red-600' : 'w-2 bg-gray-200'}`}
                  />
                ))}
              </div>

              <button 
                onClick={handleNext}
                className="p-4 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-600 hover:border-red-200 transition-all shadow-sm"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="mt-20 text-center text-gray-400 text-sm px-4">
        <p>© 2024 Zhongwen Flashcards. Sức mạnh bởi Gemini AI.</p>
        <p className="mt-1">Học tiếng Trung chưa bao giờ dễ dàng đến thế.</p>
      </footer>
    </div>
  );
};

export default App;
