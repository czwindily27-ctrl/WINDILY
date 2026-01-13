
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Blob } from '@google/genai';
import { decodeBase64, encodeBase64, decodeAudioData } from '../services/geminiService';

export const LiveVoice: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [transcription, setTranscription] = useState('');
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const stopSession = () => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.input.close();
      audioContextRef.current.output.close();
      audioContextRef.current = null;
    }
    setIsActive(false);
    setStatus('idle');
  };

  const startSession = async () => {
    try {
      setStatus('connecting');
      setIsActive(true);

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = { input: inputAudioContext, output: outputAudioContext };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('listening');
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob: Blob = {
                data: encodeBase64(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };

              // Solely rely on sessionPromise resolves as per guidelines
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
               setTranscription(prev => (prev + ' ' + message.serverContent?.outputTranscription?.text).trim());
            }

            const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              setStatus('speaking');
              const bytes = decodeBase64(audioData);
              const buffer = await decodeAudioData(bytes, outputAudioContext, 24000, 1);
              
              const source = outputAudioContext.createBufferSource();
              source.buffer = buffer;
              // Connect to output destination
              source.connect(outputAudioContext.destination);
              
              // Track end time of playback queue for smooth transitions
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setStatus('listening');
              };
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current.values()) {
                source.stop();
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live Error:', e);
            stopSession();
          },
          onclose: () => {
            stopSession();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
          }
        }
      });

      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error(err);
      alert('Could not start voice session. Check microphone permissions and API key.');
      stopSession();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-zinc-800 glass">
        <h2 className="text-xl font-bold">Live Voice</h2>
        <p className="text-sm text-zinc-500">Real-time low-latency conversational AI</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="relative mb-12">
          {isActive && (
            <>
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping scale-150"></div>
              <div className="absolute inset-0 bg-indigo-500/10 rounded-full animate-ping scale-200 [animation-delay:0.5s]"></div>
            </>
          )}
          <button
            onClick={isActive ? stopSession : startSession}
            className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl z-10 relative ${
              isActive ? 'bg-red-500 shadow-red-500/20' : 'bg-indigo-600 shadow-indigo-500/20 hover:scale-105'
            }`}
          >
            {isActive ? (
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H10a1 1 0 01-1-1v-4z" /></svg>
            ) : (
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            )}
          </button>
        </div>

        <div className="space-y-4 max-w-md w-full">
          <h3 className="text-2xl font-bold capitalize">
            {isActive ? (status === 'connecting' ? 'Establishing Connection...' : status) : 'Tap to start conversation'}
          </h3>
          <p className="text-zinc-500">
            {isActive ? 'Talk naturally. The AI will listen and respond instantly.' : 'Gemini will respond via audio with near-human latency.'}
          </p>
        </div>

        {isActive && transcription && (
          <div className="mt-12 w-full max-w-2xl glass p-6 rounded-3xl border border-zinc-800 text-left overflow-y-auto max-h-48">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Live Transcript</p>
            <p className="text-zinc-300 italic">"...{transcription.slice(-300)}"</p>
          </div>
        )}
      </div>
    </div>
  );
};
