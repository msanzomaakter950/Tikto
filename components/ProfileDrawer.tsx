
import React, { useState, useRef, useEffect } from 'react';
import { 
  X, MessageCircle, MoreHorizontal, Grid, Heart, Lock, Check, Play, 
  Trash2, DollarSign, Wallet, TrendingUp, LogOut, Camera, User as UserIcon,
  ChevronRight, CreditCard, Gift, Info
} from 'lucide-react';
import { User, Video } from '../types.ts';
import { databaseService } from '../services/databaseService.ts';

interface ProfileDrawerProps {
  user: User;
  onClose: () => void;
  isMe?: boolean;
  onProfileUpdate?: (updatedUser: User) => void;
  onLogout?: () => void;
}

export default function ProfileDrawer({ user: initialUser, onClose, isMe = false, onProfileUpdate, onLogout }: ProfileDrawerProps) {
  const [user, setUser] = useState(initialUser);
  const [activeTab, setActiveTab] = useState<'posts' | 'likes' | 'private'>('posts');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [subView, setSubView] = useState<'NONE' | 'INCOME' | 'MONETIZATION'>('NONE');
  
  // Refetch user data to ensure stats are current
  useEffect(() => {
    const freshUser = databaseService.getUserById(initialUser.id);
    if (freshUser) {
      setUser(freshUser);
    }
  }, [initialUser.id]);

  // Edit Profile Local State
  const [editName, setEditName] = useState(user.username);
  const [editBio, setEditBio] = useState(user.bio || '');
  const [editAvatar, setEditAvatar] = useState(user.avatar);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userVideos = databaseService.getVideos().filter(v => v.author.id === user.id);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...user, username: editName, bio: editBio, avatar: editAvatar };
    databaseService.saveUser(updatedUser);
    setUser(updatedUser);
    onProfileUpdate?.(updatedUser);
    setIsEditModalOpen(false);
  };

  const handleDeleteVideo = (videoId: string) => {
    if (window.confirm('Are you sure you want to delete this video?')) {
      databaseService.deleteVideo(videoId);
      onProfileUpdate?.(user); // Triggers re-render in App
    }
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setEditAvatar(url);
    }
  };

  const formatStats = (num: number = 0) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  if (subView === 'INCOME') {
    return (
      <div className="absolute inset-0 bg-black z-[90] flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b border-white/5 flex items-center gap-4">
          <button onClick={() => setSubView('NONE')}><X size={24} /></button>
          <h2 className="font-black uppercase tracking-widest text-sm">Income & Wallet</h2>
        </div>
        <div className="flex-1 p-8 space-y-8">
          <div className="bg-zinc-900 rounded-3xl p-8 border border-white/5 shadow-2xl">
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Total Balance</p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white">${user.balance?.toFixed(2) || '0.00'}</span>
              <span className="text-zinc-500 font-bold">USD</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-3">
              <Gift className="text-rose-500" />
              <span className="text-xs font-bold">Diamonds</span>
              <span className="text-xl font-black">{user.diamonds || 0}</span>
            </div>
            <div className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 flex flex-col items-center gap-3">
              <CreditCard className="text-cyan-500" />
              <span className="text-xs font-bold">Withdrawals</span>
              <span className="text-xl font-black">0</span>
            </div>
          </div>
          <button className="w-full bg-white text-black font-black py-5 rounded-2xl uppercase tracking-widest text-sm shadow-xl active:scale-95 transition-all">
            Withdraw Funds
          </button>
        </div>
      </div>
    );
  }

  if (subView === 'MONETIZATION') {
    return (
      <div className="absolute inset-0 bg-black z-[90] flex flex-col animate-in slide-in-from-right duration-300">
        <div className="p-4 border-b border-white/5 flex items-center gap-4">
          <button onClick={() => setSubView('NONE')}><X size={24} /></button>
          <h2 className="font-black uppercase tracking-widest text-sm">Monetization</h2>
        </div>
        <div className="flex-1 p-6 space-y-6">
          <div className="bg-zinc-900 rounded-3xl p-6 border border-white/5 space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-500"><TrendingUp /></div>
              <div>
                <h4 className="font-black text-sm uppercase">Creator Fund</h4>
                <p className="text-xs text-zinc-500 mt-1">Earn rewards based on video performance.</p>
              </div>
            </div>
            <div className="space-y-3">
               <div className="flex justify-between text-[10px] font-bold uppercase text-zinc-400">
                 <span>Follower Goal</span>
                 <span>{user.followers || 0} / 10,000</span>
               </div>
               <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                 <div className="h-full bg-rose-500" style={{ width: `${Math.min(((user.followers || 0) / 10000) * 100, 100)}%` }} />
               </div>
            </div>
          </div>
          <div className="bg-zinc-900 rounded-3xl p-6 border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-cyan-500/10 rounded-2xl text-cyan-500"><DollarSign /></div>
              <h4 className="font-black text-sm uppercase">Ad Revenue</h4>
            </div>
            <Lock size={16} className="text-zinc-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black z-[70] flex flex-col animate-in slide-in-from-right duration-300 overflow-hidden">
      {isSettingsOpen && (
        <div className="absolute inset-0 z-[100]">
           <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsSettingsOpen(false)} />
           <div className="absolute top-16 right-4 w-64 bg-zinc-900 rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <button onClick={() => { setSubView('INCOME'); setIsSettingsOpen(false); }} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5 text-white">
                <div className="flex items-center gap-4">
                  <Wallet size={20} />
                  <span className="font-bold text-sm">Income</span>
                </div>
                <ChevronRight size={16} className="text-zinc-600" />
              </button>
              <button onClick={() => { setSubView('MONETIZATION'); setIsSettingsOpen(false); }} className="w-full p-5 flex items-center justify-between hover:bg-white/5 border-b border-white/5 text-white">
                <div className="flex items-center gap-4">
                  <TrendingUp size={20} />
                  <span className="font-bold text-sm">Monetization</span>
                </div>
                <ChevronRight size={16} className="text-zinc-600" />
              </button>
              <button onClick={() => { onLogout?.(); setIsSettingsOpen(false); }} className="w-full p-5 flex items-center justify-between hover:bg-rose-500/10 text-rose-500">
                <div className="flex items-center gap-4">
                  <LogOut size={20} />
                  <span className="font-black uppercase tracking-widest text-xs">Logout</span>
                </div>
              </button>
           </div>
        </div>
      )}

      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-zinc-950 shrink-0">
        <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full"><X size={24} /></button>
        <h2 className="font-black uppercase tracking-[0.2em] text-sm">{user.username}</h2>
        <button onClick={() => setIsSettingsOpen(true)} className="p-2 hover:bg-white/5 rounded-full relative z-10">
          <MoreHorizontal size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="flex flex-col items-center py-10 px-6 text-center">
          <img src={user.avatar} className="w-28 h-28 rounded-full border-4 border-zinc-900 object-cover shadow-2xl mb-6" alt="" />
          <p className="text-white font-black text-2xl tracking-tight mb-1">@{user.username}</p>
          
          <div className="flex gap-10 my-8">
            <div className="flex flex-col items-center">
              <span className="text-white font-black text-xl">{formatStats(user.following)}</span>
              <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">Following</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-white font-black text-xl">{formatStats(user.followers)}</span>
              <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">Followers</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-white font-black text-xl">{formatStats(user.totalLikes)}</span>
              <span className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mt-1">Likes</span>
            </div>
          </div>

          <div className="flex gap-3 w-full max-w-sm">
            {isMe ? (
              <button onClick={() => setIsEditModalOpen(true)} className="flex-1 bg-zinc-900 text-white font-black py-4 rounded-2xl border border-white/10 uppercase tracking-widest text-xs active:scale-95">Edit profile</button>
            ) : (
              <button className="flex-1 bg-rose-500 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs">Follow</button>
            )}
          </div>
          <p className="text-zinc-400 text-sm mt-8 max-w-xs leading-relaxed font-medium">{user.bio || "Catch the flow. ✨"}</p>
        </div>

        <div className="border-t border-white/5">
          <div className="grid grid-cols-3 gap-0.5 p-0.5">
            {userVideos.length > 0 ? userVideos.map((video) => (
              <div key={video.id} className="aspect-[3/4] bg-zinc-900 overflow-hidden group relative">
                <img src={video.coverUrl || `https://picsum.photos/seed/${video.id}/300/400`} className="w-full h-full object-cover opacity-80" />
                <div className="absolute bottom-2 left-2 flex items-center gap-1 text-white text-[10px] font-black"><Play size={10} fill="white" /> {formatStats(video.likes)}</div>
                {isMe && <button onClick={() => handleDeleteVideo(video.id)} className="absolute top-2 right-2 p-1.5 bg-black/40 rounded-lg text-white/50 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14} /></button>}
              </div>
            )) : <div className="col-span-3 py-20 text-center text-zinc-700 text-[10px] font-black uppercase tracking-widest">No videos yet</div>}
          </div>
        </div>
      </div>

      {isEditModalOpen && (
        <div className="absolute inset-0 z-[110] flex items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="absolute inset-0 bg-black/90 backdrop-blur-xl" onClick={() => setIsEditModalOpen(false)} />
           <form onSubmit={handleUpdateProfile} className="relative w-full max-w-sm bg-zinc-900 border border-white/10 rounded-[2.5rem] p-8 space-y-8">
              <h3 className="text-xl font-black text-white text-center uppercase tracking-widest">Edit Profile</h3>
              <div className="flex flex-col items-center gap-4 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                 <img src={editAvatar} className="w-24 h-24 rounded-full border-2 border-white/10 object-cover" />
                 <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Change Photo</span>
                 <input type="file" ref={fileInputRef} onChange={handleAvatarChange} className="hidden" accept="image/*" />
              </div>
              <div className="space-y-4">
                <input required type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-zinc-800 border border-white/5 rounded-2xl py-4 px-6 text-white outline-none focus:border-rose-500/40 font-bold" placeholder="Username" />
                <textarea value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="Bio" className="w-full bg-zinc-800 border border-white/5 rounded-2xl p-4 text-white outline-none h-24 resize-none font-medium" />
              </div>
              <div className="flex gap-3">
                 <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 bg-zinc-800 text-zinc-500 font-black py-4 rounded-2xl uppercase text-xs">Cancel</button>
                 <button type="submit" className="flex-[2] bg-white text-black font-black py-4 rounded-2xl uppercase text-xs">Save</button>
              </div>
           </form>
        </div>
      )}
    </div>
  );
}
