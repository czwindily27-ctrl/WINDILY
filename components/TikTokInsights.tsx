
import React, { useState, useRef, useEffect } from 'react';
import { geminiService } from '../services/geminiService';
import { TikTokAnalysis, TikTokConversation } from '../types';

const MOCK_CONVERSATIONS: TikTokConversation[] = [
  {
    id: '1',
    username: 'minh_anh_99',
    lastMessage: 'Video này hài xỉu, xem chưa?',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MinhAnh',
    unread: true,
    messages: [
      { sender: 'them', text: 'Hi bạn, thấy bạn hay thả tim clip mình', time: '10:00' },
      { sender: 'me', text: 'Haha tại clip bạn vibe quá mà', time: '10:05' },
      { sender: 'them', text: 'Video này hài xỉu, xem chưa? [Link Video]', time: '10:10' }
    ]
  },
  {
    id: '2',
    username: 'hoang_duong_fx',
    lastMessage: 'Check inbox lẹ bạn ơi',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Hoang',
    unread: false,
    messages: [
      { sender: 'them', text: 'Sắp có trend mới rồi đó', time: 'Yesterday' },
      { sender: 'me', text: 'Trend gì thế?', time: 'Yesterday' },
      { sender: 'them', text: 'Check inbox lẹ bạn ơi', time: 'Yesterday' }
    ]
  },
  {
    id: '3',
    username: 'linh_chi_ne',
    lastMessage: 'Cảm ơn bạn nhé!',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=LinhChi',
    unread: false,
    messages: [
      { sender: 'me', text: 'Bạn phối đồ đỉnh thật sự', time: '2 days ago' },
      { sender: 'them', text: 'Cảm ơn bạn nhé!', time: '2 days ago' }
    ]
  }
];

export const TikTokInsights: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [selectedConv, setSelectedConv] = useState<TikTokConversation | null>(null);
  const [analysis, setAnalysis] = useState<TikTokAnalysis | null>(null);

  const handleConnect = () => {
    setLoading(true);
    // Giả lập popup login TikTok
    setTimeout(() => {
      setLoading(false);
      setIsConnected(true);
      setSyncing(true);
      setTimeout(() => setSyncing(false), 2000);
    }, 1500);
  };

  const analyzeConversation = async (conv: TikTokConversation) => {
    setSelectedConv(conv);
    setAnalysis(null);
    setLoading(true);
    
    const chatText = conv.messages.map(m => `${m.sender === 'me' ? 'Tôi' : conv.username}: ${m.text}`).join('\n');
    
    try {
      const result = await geminiService.analyzeTikTokChat(chatText);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      alert('Phân tích thất bại.');
    } finally {
      setLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-8 animate-in fade-in duration-700">
        <div className="relative">
          <div className="w-24 h-24 bg-zinc-900 rounded-[2rem] flex items-center justify-center shadow-2xl border border-zinc-800">
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.03 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.33-.85.51-1.44 1.43-1.58 2.41-.14 1.01.23 2.08.94 2.79.71.71 1.75 1.04 2.74.83 1.04-.21 1.94-.96 2.34-1.94.13-.34.19-.71.19-1.07.03-3.95.01-7.91.02-11.87z"/></svg>
          </div>
          <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center border-4 border-zinc-950">
             <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          </div>
        </div>
        <div className="max-w-md space-y-3">
          <h2 className="text-4xl font-black tracking-tight bg-gradient-to-r from-white via-zinc-400 to-white bg-clip-text text-transparent">Direct TikTok Sync</h2>
          <p className="text-zinc-500 font-medium">Kết nối trực tiếp với TikTok Messenger để phân tích độ "hợp cạ" và giải mã ẩn ý của đối phương ngay lập tức.</p>
        </div>
        <button
          onClick={handleConnect}
          disabled={loading}
          className="group relative px-10 py-4 bg-white text-black font-black rounded-full transition-all hover:scale-105 active:scale-95 flex items-center gap-3 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-transparent to-red-500 opacity-0 group-hover:opacity-20 transition-opacity"></div>
          {loading ? (
             <div className="flex gap-1">
               <div className="w-2 h-2 bg-black rounded-full animate-bounce"></div>
               <div className="w-2 h-2 bg-black rounded-full animate-bounce [animation-delay:0.2s]"></div>
               <div className="w-2 h-2 bg-black rounded-full animate-bounce [animation-delay:0.4s]"></div>
             </div>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.03 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.33-.85.51-1.44 1.43-1.58 2.41-.14 1.01.23 2.08.94 2.79.71.71 1.75 1.04 2.74.83 1.04-.21 1.94-.96 2.34-1.94.13-.34.19-.71.19-1.07.03-3.95.01-7.91.02-11.87z"/></svg>
              Kết nối với TikTok
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-zinc-950 overflow-hidden">
      {/* Inbox List */}
      <div className="w-80 border-r border-zinc-900 flex flex-col glass">
        <div className="p-6 border-b border-zinc-900">
           <h2 className="text-xl font-black">Messages</h2>
           {syncing && (
             <div className="flex items-center gap-2 mt-2">
                <div className="w-3 h-3 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Đang đồng bộ...</span>
             </div>
           )}
        </div>
        <div className="flex-1 overflow-y-auto">
          {MOCK_CONVERSATIONS.map((conv) => (
            <button
              key={conv.id}
              onClick={() => analyzeConversation(conv)}
              className={`w-full p-4 flex gap-4 items-center transition-all hover:bg-zinc-900/50 relative group ${selectedConv?.id === conv.id ? 'bg-zinc-900 border-l-4 border-cyan-500' : ''}`}
            >
              <div className="relative">
                <img src={conv.avatar} className="w-12 h-12 rounded-full border border-zinc-800" />
                {conv.unread && <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-zinc-950"></div>}
              </div>
              <div className="flex-1 text-left overflow-hidden">
                <div className="font-bold text-sm truncate">{conv.username}</div>
                <div className="text-xs text-zinc-500 truncate">{conv.lastMessage}</div>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-black text-cyan-500 uppercase">Analyze</div>
            </button>
          ))}
        </div>
        <button 
          onClick={() => setIsConnected(false)}
          className="p-4 text-xs text-zinc-600 hover:text-red-400 transition-colors border-t border-zinc-900"
        >
          Ngắt kết nối tài khoản
        </button>
      </div>

      {/* Analysis View */}
      <div className="flex-1 overflow-y-auto relative">
        {!selectedConv ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-600 space-y-4">
             <svg className="w-16 h-16 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
             <p className="font-bold text-sm">Chọn một cuộc hội thoại để bắt đầu phân tích Insights</p>
          </div>
        ) : (
          <div className="p-8 max-w-3xl mx-auto space-y-8 animate-in slide-in-from-right-4 duration-500">
            {/* Header */}
            <div className="flex items-center gap-6">
               <img src={selectedConv.avatar} className="w-20 h-20 rounded-full border-2 border-zinc-800" />
               <div>
                  <h3 className="text-3xl font-black text-white">@{selectedConv.username}</h3>
                  <div className="flex gap-2 mt-2">
                    <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-cyan-500/20">TikTok Direct</span>
                    <span className="px-3 py-1 bg-red-500/10 text-red-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-500/20">Synced</span>
                  </div>
               </div>
            </div>

            {loading ? (
              <div className="glass border border-zinc-800 rounded-3xl p-12 flex flex-col items-center justify-center space-y-6">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="font-bold text-lg">AI đang quét dữ liệu hội thoại...</p>
                    <p className="text-xs text-zinc-500 font-medium tracking-widest uppercase">Đang giải mã Slang & Vibe</p>
                  </div>
              </div>
            ) : analysis && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="glass border border-zinc-800 rounded-3xl p-6 bg-gradient-to-br from-cyan-500/5 to-transparent">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4 block">Engagement Level</span>
                    <div className="text-4xl font-black text-white">{analysis.engagementLevel}</div>
                  </div>
                  <div className="glass border border-zinc-800 rounded-3xl p-6 bg-gradient-to-br from-red-500/5 to-transparent">
                    <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4 block">The Vibe</span>
                    <p className="text-sm font-medium italic text-zinc-300">"{analysis.vibes}"</p>
                  </div>
                </div>

                <div className="glass border border-zinc-800 rounded-3xl p-8 space-y-6">
                  <h4 className="text-sm font-black text-zinc-400 uppercase tracking-widest">Slang & Inside Jokes Decoded</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {analysis.slangDecoded.map((s, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                        <div className="px-3 py-1 bg-white text-black text-xs font-black rounded-lg">#{s.term}</div>
                        <div className="text-xs text-zinc-400 font-medium">{s.meaning}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass border border-cyan-500/20 bg-cyan-500/5 rounded-3xl p-8 border-l-8 border-l-cyan-500">
                   <h4 className="text-sm font-black text-cyan-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      Chiến thuật phản hồi
                   </h4>
                   <p className="text-zinc-200 leading-relaxed font-medium">{analysis.responseStrategy}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
