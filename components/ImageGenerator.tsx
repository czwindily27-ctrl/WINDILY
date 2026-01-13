
import React, { useState } from 'react';
import { geminiService } from '../services/geminiService';
import { GeneratedImage } from '../types';

export const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<any>('1:1');
  const [generating, setGenerating] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);

  const handleGenerate = async () => {
    if (!prompt.trim() || generating) return;
    setGenerating(true);

    try {
      const url = await geminiService.generateImage(prompt, aspectRatio);
      if (url) {
        const newImg: GeneratedImage = {
          id: Date.now().toString(),
          url,
          prompt,
          timestamp: Date.now()
        };
        setImages(prev => [newImg, ...prev]);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to generate image. Please check API quota or prompt guidelines.');
    } finally {
      setGenerating(false);
    }
  };

  const aspectRatios = ["1:1", "16:9", "9:16", "4:3", "3:4"];

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-zinc-800 glass">
        <h2 className="text-xl font-bold">Image Forge</h2>
        <p className="text-sm text-zinc-500 tracking-tight">Generate stunning visuals with Gemini 2.5 Flash</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="glass border border-zinc-800 rounded-3xl p-6 space-y-6 shadow-xl">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-zinc-400 uppercase tracking-widest px-1">Describe your vision</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic synthwave cityscape with neon lights and flying cars, high resolution, digital art style..."
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[120px] transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div className="space-y-2">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block">Aspect Ratio</span>
                <div className="flex gap-2">
                  {aspectRatios.map((ratio) => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        aspectRatio === ratio 
                          ? 'bg-indigo-600 border-indigo-500 text-white' 
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating || !prompt.trim()}
                className="ml-auto bg-white text-zinc-950 px-8 py-3 rounded-xl font-bold hover:bg-zinc-200 transition-all disabled:opacity-50 flex items-center gap-2 shadow-xl"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Forging...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    Generate
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
            {images.map((img) => (
              <div key={img.id} className="group glass border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl transition-transform hover:-translate-y-1">
                <div className="relative aspect-square">
                  <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                    <p className="text-sm font-medium line-clamp-2">{img.prompt}</p>
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = img.url;
                        link.download = `generated-${img.id}.png`;
                        link.click();
                      }}
                      className="mt-3 w-fit bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors"
                    >
                      Download PNG
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
