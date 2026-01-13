
import React, { useState } from 'react';
import { AppTab } from './types';
import { Layout } from './components/Layout';
import { Chat } from './components/Chat';
import { ImageGenerator } from './components/ImageGenerator';
import { LiveVoice } from './components/LiveVoice';
import { RelationshipAnalyst } from './components/RelationshipAnalyst';
import { TikTokInsights } from './components/TikTokInsights';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CHAT);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.CHAT:
        return <Chat key="normal-chat" />;
      case AppTab.IMAGES:
        return <ImageGenerator />;
      case AppTab.VOICE:
        return <LiveVoice />;
      case AppTab.SEARCH:
        return <Chat key="search-chat" useSearch={true} />;
      case AppTab.RELATIONSHIP:
        return <RelationshipAnalyst />;
      case AppTab.TIKTOK:
        return <TikTokInsights />;
      default:
        return <Chat />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="flex-1 flex flex-col overflow-hidden">
        {renderContent()}
      </div>
      
      {/* Visual background details */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-pink-500/10 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2 -z-10"></div>
    </Layout>
  );
};

export default App;
