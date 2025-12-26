
import React, { useState, useRef, useEffect } from 'react';
import { Home, Compass, User, Plus, MessageCircle, Settings, Bell, ChevronLeft, Heart, UserPlus, Search } from 'lucide-react';
import VideoCard from './components/VideoCard.tsx';
import AIAssistant from './components/AIAssistant.tsx';
import VideoUpload from './components/VideoUpload.tsx';
import CommentsDrawer from './components/CommentsDrawer.tsx';
import ProfileDrawer from './components/ProfileDrawer.tsx';
import AuthModal from './components/AuthModal.tsx';
import { Video, User as UserType } ff
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCommentsVideo, setActiveCommentsVideo] = useState<Video | null>(null);
  const [activeProfileUser, setActiveProfileUser] = useState<UserType | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [currentView, setCurrentView] = useState<'Home' | 'Explore' | 'Inbox' | 'Profile'>('Home');
  const [currentTab, setCurrentTab] = useState<'Following' | 'For You'>('For You');
  const containerRef = useRef<HTMLDivElement>(null);

  // Load videos and user from "Database" on mount
  useEffect(() => {
    refreshContent();
    
    const savedUser = databaseService.getCurrentUser();
    if (savedUser) {
      setCurrentUser(savedUser);
    }
  }, []);

  const refreshContent = () => {
    const savedVideos = databaseService.getVideos();
    setVideos([...savedVideos]);
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const scrollPos = containerRef.current.scrollTop;
      const height = containerRef.current.clientHeight;
      const index = Math.round(scrollPos / height);
      if (index !== activeIndex) {
        setActiveIndex(index);
        setActiveCommentsVideo(null);
        setActiveProfileUser(null);
      }
    }
  };

  const handleUpload = (newVideo: Video) => {
    databaseService.saveVideo(newVideo);
    refreshContent();
    setIsUploadOpen(false);
    setCurrentView('Home');
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenProfile = (user: UserType) => {
    setActiveProfileUser(user);
  };

  const handleLoginSuccess = (userData: UserType) => {
    databaseService.saveUser(userData);
    setCurrentUser(userData);
    setIsAuthOpen(false);
  };

  const handleNavClick = (view: 'Home' | 'Explore' | 'Inbox' | 'Profile') => {
    if ((view === 'Inbox' || view === 'Profile') && !currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setCurrentView(view);
  };

  const handleLogout = () => {
    databaseService.logout();
    setCurrentUser(null);
    setCurrentView('Home');
    refreshContent();
  };

  const handleProfileUpdate = (updatedUser: UserType) => {
    setCurrentUser(updatedUser);
    refreshContent(); // Ensure videos in feed show new avatar/username
  };

  return (
    <div className="flex flex-col h-screen w-full bg-black overflow-hidden font-sans select-none">
      
      {currentView === 'Home' && (
        <>
          <div className="fixed top-0 left-0 right-0 h-16 flex items-center justify-center gap-6 px-4 bg-gradient-to-b from-black/60 to-transparent z-50 pointer-events-none">
            <button 
              onClick={() => setCurrentTab('Following')}
              className={`text-white font-bold transition-all pointer-events-auto px-2 py-1 ${currentTab === 'Following' ? 'opacity-100 scale-110' : 'opacity-60 hover:opacity-80'}`}
            >
              Following
              {currentTab === 'Following' && <div className="h-0.5 bg-white w-6 mx-auto mt-0.5 rounded-full" />}
            </button>
            <div className="w-1 h-1 bg-white rounded-full opacity-30 mt-1"></div>
            <button 
              onClick={() => setCurrentTab('For You')}
              className={`text-white font-bold transition-all pointer-events-auto px-2 py-1 ${currentTab === 'For You' ? 'opacity-100 scale-110' : 'opacity-60 hover:opacity-80'}`}
            >
              For You
              {currentTab === 'For You' && <div className="h-0.5 bg-white w-6 mx-auto mt-0.5 rounded-full" />}
            </button>
          </div>

          <main 
            ref={containerRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-scroll snap-y snap-mandatory relative scroll-smooth video-container no-scrollbar"
          >
            {videos.length > 0 ? videos.map((video, index) => (
              <VideoCard 
                key={video.id + (currentUser?.avatar || '')} // Force refresh on user update
                video={video} 
                active={index === activeIndex} 
                onOpenChat={(v) => setActiveCommentsVideo(v)}
                onOpenProfile={(u) => handleOpenProfile(u)}
              />
            )) : (
              <div className="h-full w-full flex items-center justify-center text-zinc-500 font-bold uppercase tracking-widest animate-pulse">
                Initializing Yola...
              </div>
            )}
          </main>
        </>
      )}

      {currentView === 'Inbox' && currentUser && (
        <div className="flex-1 bg-black flex flex-col animate-in fade-in duration-300">
           <div className="p-4 border-b border-white/5 flex items-center justify-between">
              <h1 className="text-white font-black text-xl uppercase tracking-widest">Notifications</h1>
              <MessageCircle className="text-white" size={24} />
           </div>
           <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 animate-in slide-in-from-right duration-300" style={{ animationDelay: `${i*100}ms` }}>
                  <img src={`https://picsum.photos/seed/notif${i}/50/50`} className="w-12 h-12 rounded-full object-cover" />
                  <div className="flex-1">
                    <p className="text-white text-sm">
                      <span className="font-bold">user_{i+23}</span> started following you.
                    </p>
                    <span className="text-zinc-500 text-xs">2h ago</span>
                  </div>
                  <button className="bg-[#fe2c55] text-white text-xs font-bold px-4 py-2 rounded-md">Follow</button>
                </div>
              ))}
              <div className="py-8 text-center text-zinc-600 text-xs font-bold uppercase tracking-widest">
                No more notifications
              </div>
           </div>
        </div>
      )}

      {currentView === 'Profile' && currentUser && (
        <div className="flex-1 relative">
          <ProfileDrawer 
            user={currentUser} 
            onClose={() => setCurrentView('Home')} 
            isMe 
            onProfileUpdate={handleProfileUpdate}
            onLogout={handleLogout}
          />
        </div>
      )}

      {currentView === 'Explore' && (
        <div className="flex-1 bg-black flex flex-col">
          <div className="p-4 bg-zinc-950 border-b border-white/5">
             <div className="bg-zinc-900 rounded-lg flex items-center px-3 py-2 text-zinc-500 gap-2">
                <Search size={18} />
                <span className="text-sm">Search creators, videos...</span>
             </div>
          </div>
          <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-0.5 no-scrollbar">
             {[...Array(10)].map((_, i) => (
                <div key={i} className="aspect-square bg-zinc-900 relative group overflow-hidden animate-in fade-in duration-500">
                   <img src={`https://picsum.photos/seed/explore${i}/400/400`} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>
             ))}
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-black border-t border-white/5 flex items-center justify-around px-2 z-50">
        <button 
          onClick={() => handleNavClick('Home')}
          className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${currentView === 'Home' ? 'text-white' : 'text-zinc-500'}`}
        >
          <Home size={24} fill={currentView === 'Home' ? "currentColor" : "none"} strokeWidth={2} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => handleNavClick('Explore')}
          className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${currentView === 'Explore' ? 'text-white' : 'text-zinc-500'}`}
        >
          <Compass size={24} />
          <span className="text-[10px] font-bold">Explore</span>
        </button>
        <button 
          onClick={() => {
            if (!currentUser) setIsAuthOpen(true);
            else setIsUploadOpen(true);
          }}
          className="relative px-3 h-full flex items-center group transition-transform active:scale-75"
        >
            <div className="relative bg-white rounded-lg px-3 py-1.5 flex items-center justify-center transition-transform shadow-lg">
                <div className="absolute -left-1.5 top-0 bottom-0 w-3 bg-[#00f2ea] rounded-l-lg -z-10" />
                <div className="absolute -right-1.5 top-0 bottom-0 w-3 bg-[#fe2c55] rounded-r-lg -z-10" />
                <Plus size={20} className="text-black stroke-[4px]" />
            </div>
        </button>
        <button 
          onClick={() => handleNavClick('Inbox')}
          className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${currentView === 'Inbox' ? 'text-white' : 'text-zinc-500'}`}
        >
          <MessageCircle size={24} fill={currentView === 'Inbox' ? "currentColor" : "none"} />
          <span className="text-[10px] font-bold">Inbox</span>
        </button>
        <button 
          onClick={() => handleNavClick('Profile')}
          className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${currentView === 'Profile' ? 'text-white' : 'text-zinc-500'}`}
        >
          <User size={24} fill={currentView === 'Profile' ? "currentColor" : "none"} />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </nav>

      {/* Overlays */}
      {isAuthOpen && (
        <AuthModal 
          onClose={() => setIsAuthOpen(false)} 
          onLoginSuccess={handleLoginSuccess} 
        />
      )}

      {activeCommentsVideo && (
        <CommentsDrawer video={activeCommentsVideo} onClose={() => setActiveCommentsVideo(null)} />
      )}

      {activeProfileUser && (
        <ProfileDrawer 
          user={activeProfileUser} 
          onClose={() => setActiveProfileUser(null)} 
          isMe={activeProfileUser.id === currentUser?.id}
          onProfileUpdate={handleProfileUpdate}
          onLogout={handleLogout}
        />
      )}

      {isUploadOpen && currentUser && (
        <VideoUpload 
          user={currentUser}
          onClose={() => setIsUploadOpen(false)} 
          onUpload={handleUpload} 
        />
      )}
    </div>
  );
};

export default App;
