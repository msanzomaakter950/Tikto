
import React, { useState, useEffect, useRef } from 'react';
import { X, Heart, Send, Smile } from 'lucide-react';
import { Video, Comment, User } from '../types.ts';

interface CommentsDrawerProps {
  video: Video;
  onClose: () => void;
}

const ME: User = {
  id: 'me',
  username: 'current_user',
  avatar: 'https://picsum.photos/seed/me/100/100',
};

const MOCK_COMMENTS: Comment[] = [
  {
    id: 'c1',
    user: { id: 'u10', username: 'skater_girl', avatar: 'https://picsum.photos/seed/10/50/50' },
    text: 'This vibe is immaculate! 🔥',
    likes: 245,
    timestamp: Date.now() - 3600000,
  },
  {
    id: 'c2',
    user: { id: 'u11', username: 'pixel_art', avatar: 'https://picsum.photos/seed/11/50/50' },
    text: 'Where was this filmed? Looks amazing!',
    likes: 12,
    timestamp: Date.now() - 7200000,
  },
  {
    id: 'c3',
    user: { id: 'u12', username: 'travel_bug', avatar: 'https://picsum.photos/seed/12/50/50' },
    text: 'Added to my bucket list! ✈️',
    likes: 89,
    timestamp: Date.now() - 86400000,
  },
];

export default function CommentsDrawer({ video, onClose }: CommentsDrawerProps) {
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleSend = () => {
    if (!inputText.trim()) return;
    const newComment: Comment = {
      id: Date.now().toString(),
      user: ME,
      text: inputText,
      likes: 0,
      timestamp: Date.now(),
    };
    setComments([newComment, ...comments]);
    setInputText('');
  };

  return (
    <div className="absolute inset-x-0 bottom-0 top-[30%] bg-zinc-950 rounded-t-[1.5rem] z-[60] flex flex-col border-t border-white/10 animate-in slide-in-from-bottom duration-300 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5 shrink-0">
        <div className="w-8"></div>
        <h3 className="text-white text-sm font-bold">{video.comments + comments.length - MOCK_COMMENTS.length} comments</h3>
        <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full text-zinc-400 transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Comments List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3 group">
            <img src={comment.user.avatar} className="w-8 h-8 rounded-full object-cover shrink-0" alt="" />
            <div className="flex-1 space-y-1">
              <p className="text-zinc-500 text-[12px] font-bold">
                {comment.user.username} <span className="font-normal ml-2 opacity-40">· 2h</span>
              </p>
              <p className="text-white text-[14px] leading-relaxed">{comment.text}</p>
              <div className="flex items-center gap-4 mt-1 text-zinc-500">
                <button className="text-[11px] font-bold hover:text-white transition-colors">Reply</button>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1 mt-1">
              <Heart size={16} className="text-zinc-600 hover:text-rose-500 transition-colors cursor-pointer" />
              <span className="text-[10px] text-zinc-600 font-bold">{comment.likes > 0 ? comment.likes : ''}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Input Field */}
      <div className="p-4 border-t border-white/5 bg-zinc-950/80 pb-8">
        <div className="flex items-center gap-3 bg-zinc-900 rounded-full px-4 py-2 border border-white/5 focus-within:border-white/20 transition-all">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Add comment..."
            className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-zinc-600"
          />
          <button className="text-zinc-400 hover:text-zinc-200 transition-colors">
            <Smile size={20} />
          </button>
          <button 
            onClick={handleSend}
            className={`transition-all ${inputText.trim() ? 'text-rose-500 scale-110' : 'text-zinc-700 pointer-events-none'}`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
