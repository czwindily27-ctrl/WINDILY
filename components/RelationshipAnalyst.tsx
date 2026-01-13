
import React, { useState, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { RelationshipAnalysis } from '../types';

export const RelationshipAnalyst: React.FC = () => {
  const [text, setText] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RelationshipAnalysis | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!text.trim() && images.length === 0) return;
    setLoading(true);
    try {
      const analysis = await geminiService.analyzeRelationship(text, images);
      setResult(analysis);
    } catch (error) {
      console.error(error);
      alert('Phân tích thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  // Explicitly cast Array.from result to File[] to fix 'unknown' to 'Blob' (browser) conversion error
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-6 border-b border-zinc-800 glass">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <svg className="w-6 h-6 text-pink-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
          Relationship potential AI
        </h2>
        <p className="text-sm text-zinc-500">Phân tích tin nhắn để tìm ra tiềm năng thực sự trong mối quan hệ của bạn.</p>
      </div>

      <div className="p-6 max-w-4xl mx-auto w-full space-y-8">
        <div className="glass border border-zinc-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Dán nội dung hội thoại tại đây hoặc tải lên ảnh chụp màn hình..."
            className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 focus:outline-none focus:ring-2 focus:ring-pink-500/50 min-h-[150px] transition-all"
          />
          
          <div className="flex flex-wrap gap-2">
            {images.map((img, i) => (
              <div key={i} className="relative group">
                <img src={img} className="w-20 h-20 object-cover rounded-lg border border-zinc-700" />
                <button 
                  onClick={() => setImages(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 bg-zinc-900 border border-zinc-800 border-dashed rounded-lg flex items-center justify-center text-zinc-500 hover:text-white hover:border-zinc-600 transition-all"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </button>
            <input type="file" ref={fileInputRef} hidden multiple onChange={handleFileChange} accept="image/*" />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || (!text.trim() && images.length === 0)}
            className="w-full py-4 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-bold rounded-2xl transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : "Phân tích ngay"}
          </button>
        </div>

        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
            {/* Score Card */}
            <div className="glass border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
              <h3 className="text-zinc-400 uppercase tracking-widest text-xs font-bold">Chỉ số tương thích</h3>
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-32 h-32">
                  <circle className="text-zinc-800" strokeWidth="8" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                  <circle className="text-pink-500" strokeWidth="8" strokeDasharray={364} strokeDashoffset={364 - (364 * result.compatibilityScore) / 100} strokeLinecap="round" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                </svg>
                <span className="absolute text-4xl font-black">{result.compatibilityScore}%</span>
              </div>
              <p className="text-xl font-semibold text-zinc-200">{result.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Green Flags */}
              <div className="glass border border-green-900/30 bg-green-500/5 rounded-3xl p-6">
                <h4 className="text-green-500 font-bold mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Green Flags
                </h4>
                <ul className="space-y-2">
                  {result.greenFlags.map((flag, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2 italic">
                      <span>•</span> {flag}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Red Flags */}
              <div className="glass border border-red-900/30 bg-red-500/5 rounded-3xl p-6">
                <h4 className="text-red-500 font-bold mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  Red Flags
                </h4>
                <ul className="space-y-2">
                  {result.redFlags.map((flag, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex items-start gap-2 italic">
                      <span>•</span> {flag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Analysis & Advice */}
            <div className="glass border border-zinc-800 rounded-3xl p-8 space-y-6">
              <div>
                <h4 className="text-indigo-400 font-bold mb-2 uppercase tracking-widest text-xs">Động lực cảm xúc</h4>
                <p className="text-zinc-300 leading-relaxed">{result.emotionalDynamic}</p>
              </div>
              <div className="p-6 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                <h4 className="text-indigo-300 font-bold mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Lời khuyên từ chuyên gia
                </h4>
                <p className="text-indigo-100 italic leading-relaxed">{result.advice}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
