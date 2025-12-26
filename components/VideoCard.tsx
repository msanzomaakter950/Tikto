
import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { Video, TransitionType, SubtitleSegment, User } from '../types.ts';
import { Heart, MessageCircle, Share2, Music, UserPlus, AlertCircle, SmilePlus, Loader2, Plus, Play, Sparkles, Check } from 'lucide-react';
import { databaseService } from '../services/databaseService.ts';

interface VideoCardProps {
  video: Video;
  active: boolean;
  onOpenChat: (video: Video) => void;
  onOpenProfile: (user: User) => void;
}

interface Reaction {
  id: number;
  emoji: string;
  left: string;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, active, onOpenChat, onOpenProfile }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(video.likes);
  const [isLikeAnimating, setIsLikeAnimating] = useState(false); // State for text animation
  const [hasError, setHasError] = useState(false);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [currentSegIndex, setCurrentSegIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transEffect, setTransEffect] = useState<TransitionType>('none');
  const [isFollowed, setIsFollowed] = useState(false);
  const lastTapRef = useRef<number>(0);

  const currentUser = databaseService.getCurrentUser();

  useEffect(() => {
    if (currentUser && video.author) {
      setIsFollowed(databaseService.isFollowing(currentUser.id, video.author.id));
    }
  }, [currentUser, video.author]);

  const segments = useMemo(() => video.segments || [
    { id: 'legacy', startTime: video.startTime || 0, endTime: video.endTime || video.duration, transition: 'none' as const }
  ], [video.segments, video.startTime, video.endTime, video.duration]);

  const activeSubtitle = useMemo(() => {
    if (!video.subtitles || typeof video.subtitles === 'string') return null;
    return (video.subtitles as SubtitleSegment[]).find(
      s => currentTime >= s.start && currentTime <= s.end
    );
  }, [video.subtitles, currentTime]);

  useEffect(() => {
    let isMounted = true;
    if (active && video.musicUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(video.musicUrl);
      }
      const audio = audioRef.current;
      audio.src = video.musicUrl;
      audio.volume = video.musicVolume ?? 1.0;
      audio.currentTime = video.musicStartTime || 0;
      audio.loop = true;
      
      const playAudio = async () => {
        try {
          await audio.play();
        } catch (e) {
          if (isMounted) console.warn("Audio play failed");
        }
      };
      playAudio();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
    
    return () => {
      isMounted = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, [active, video.musicUrl, video.musicStartTime, video.musicVolume]);

  useEffect(() => {
    let isMounted = true;
    const videoEl = videoRef.current;
    
    if (active && videoEl) {
      setHasError(false);
      setIsLoading(true);
      
      videoEl.volume = video.originalVolume ?? 1.0;
      videoEl.muted = video.originalVolume === 0;
      
      if (video.visualEffect) {
        videoEl.playbackRate = video.visualEffect.playbackRate || 1;
      }
      
      const firstSeg = segments[0];
      setCurrentSegIndex(0);
      videoEl.currentTime = firstSeg.startTime;
      
      const startPlayback = async () => {
        try {
          await videoEl.play();
          if (isMounted) {
            setIsPlaying(true);
            setIsLoading(false);
          }
        } catch (e) {
          if (isMounted) {
            if ((e as Error).name !== 'AbortError') {
              setHasError(true);
            }
            setIsPlaying(false);
            setIsLoading(false);
          }
        }
      };
      
      startPlayback();
    } else if (videoEl) {
      videoEl.pause();
      setIsPlaying(false);
      setIsLoading(false);
    }
    
    return () => {
      isMounted = false;
      if (videoEl) videoEl.pause();
    };
  }, [active, video.url, video.visualEffect, video.originalVolume, video.duration, segments]);

  const handleTimeUpdate = () => {
    const videoEl = videoRef.current;
    if (!videoEl || segments.length === 0) return;
    
    setCurrentTime(videoEl.currentTime);
    const activeSeg = segments[currentSegIndex];

    if (activeSeg && videoEl.currentTime >= (activeSeg.endTime - 0.1)) {
      const nextIndex = (currentSegIndex + 1) % segments.length;
      if (activeSeg.transition !== 'none') {
        setTransEffect(activeSeg.transition);
        setIsTransitioning(true);
        setTimeout(() => setIsTransitioning(false), 500);
      }
      videoEl.currentTime = segments[nextIndex].startTime;
      setCurrentSegIndex(nextIndex);
      if (nextIndex === 0 && audioRef.current) {
        audioRef.current.currentTime = video.musicStartTime || 0;
      }
    }
  };

  const addReaction = useCallback((emoji: string) => {
    const newReaction: Reaction = { id: Date.now(), emoji, left: `${Math.random() * 60 + 20}%` };
    setReactions(prev => [...prev, newReaction]);
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== newReaction.id));
    }, 2000);
  }, []);

  const handleLikeToggle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    const newCount = newLikedState ? likesCount + 1 : likesCount - 1;
    setLikesCount(newCount);
    if (newLikedState) addReaction('❤️');
    
    // Trigger number animation
    setIsLikeAnimating(true);
    setTimeout(() => setIsLikeAnimating(false), 200);

    databaseService.updateVideoStats(video.id, newCount, video.author.id);
  };

  const handleFollow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) return;
    databaseService.followUser(currentUser.id, video.author.id);
    setIsFollowed(true);
  };

  const handleVideoClick = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      if (!isLiked) handleLikeToggle();
    } else {
      togglePlay();
    }
    lastTapRef.current = now;
  };

  const togglePlay = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        if (audioRef.current) audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await videoRef.current.play();
          if (audioRef.current) await audioRef.current.play();
          setIsPlaying(true);
        } catch (e) {
          console.warn("Play failed", e);
        }
      }
    }
  };

  const formatStats = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const filterString = video.visualEffect 
    ? `${video.visualEffect.filter || ''} brightness(${video.visualEffect.brightness ?? 1}) contrast(${video.visualEffect.contrast ?? 1}) saturate(${video.visualEffect.saturation ?? 1})`.trim()
    : 'none';

  return (
    <div className="relative h-full w-full snap-start bg-black flex items-center justify-center overflow-hidden">
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden" onClick={handleVideoClick}>
        {hasError ? (
          <div className="flex flex-col items-center gap-4 text-zinc-500">
            <AlertCircle size={48} />
            <p className="text-sm font-medium">Video Unavailable</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            className={`h-full w-full object-cover transition-transform duration-300 ${video.visualEffect?.className || ''}`}
            style={{ filter: filterString, transform: video.visualEffect?.transform || 'none' }}
            loop={false} playsInline preload="auto" poster={video.coverUrl}
            onTimeUpdate={handleTimeUpdate}
            onWaiting={() => setIsLoading(true)}
            onPlaying={() => { setIsLoading(false); setIsPlaying(true); }}
            onCanPlay={() => setIsLoading(false)}
          >
            <source src={video.url} type="video/mp4" />
          </video>
        )}

        {!isPlaying && !isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <div className="bg-black/20 p-8 rounded-full backdrop-blur-sm animate-in zoom-in duration-200">
                <Play size={64} fill="white" className="text-white opacity-80" />
            </div>
          </div>
        )}

        {isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
            <Loader2 size={48} className="text-white/40 animate-spin" />
          </div>
        )}

        {activeSubtitle && isPlaying && (
          <div className="absolute bottom-[25%] left-0 right-0 px-10 pointer-events-none text-center z-20">
            <span className="inline-block px-4 py-2 rounded-lg bg-black/40 backdrop-blur-md text-white text-lg font-bold shadow-xl border border-white/10 leading-snug">
              {activeSubtitle.text}
            </span>
          </div>
        )}
      </div>

      <div className="absolute inset-0 pointer-events-none z-30">
        {reactions.map(r => (
            <div key={r.id} className="absolute bottom-20 text-6xl animate-float-up drop-shadow-2xl" style={{ left: r.left }}>
                {r.emoji}
            </div>
        ))}
      </div>

      <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5 z-40">
        <div className="relative mb-3 group cursor-pointer" onClick={(e) => { e.stopPropagation(); onOpenProfile(video.author); }}>
          <div className="w-12 h-12 rounded-full border-2 border-white overflow-hidden bg-zinc-800 shadow-xl transition-transform active:scale-90">
            <img src={video.author.avatar} className="w-full h-full object-cover" alt={video.author.username} />
          </div>
          {!isFollowed && currentUser?.id !== video.author.id && (
            <button 
              onClick={handleFollow}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#fe2c55] text-white rounded-full w-5 h-5 flex items-center justify-center border-2 border-black hover:scale-110 active:scale-75 transition-all shadow-lg"
            >
              <Plus size={12} strokeWidth={5} />
            </button>
          )}
          {isFollowed && currentUser?.id !== video.author.id && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white text-black rounded-full w-5 h-5 flex items-center justify-center border-2 border-black animate-in zoom-in">
              <Check size={10} strokeWidth={5} />
            </div>
          )}
        </div>
        
        <button onClick={handleLikeToggle} className="flex flex-col items-center group active:scale-[1.4] transition-transform duration-150">
          <Heart size={36} fill={isLiked ? "#fe2c55" : "white"} strokeWidth={0} className={`${isLiked ? 'text-[#fe2c55]' : 'text-white'} drop-shadow-2xl transition-colors`} />
          <span className={`text-[12px] font-bold mt-1 text-white drop-shadow-md select-none transition-all duration-200 ${isLikeAnimating ? 'scale-150 text-[#fe2c55]' : 'scale-100'}`}>
            {formatStats(likesCount)}
          </span>
        </button>

        <button onClick={(e) => { e.stopPropagation(); onOpenChat(video); }} className="flex flex-col items-center active:scale-110 transition-transform duration-100 group">
          <MessageCircle size={36} fill="white" strokeWidth={0} className="text-white drop-shadow-2xl group-active:scale-90" />
          <span className="text-[12px] font-bold mt-1 text-white drop-shadow-md select-none">{formatStats(video.comments)}</span>
        </button>

        <button onClick={(e) => { e.stopPropagation(); setShowReactionPicker(!showReactionPicker); }} className={`flex flex-col items-center transition-transform ${showReactionPicker ? 'scale-110 text-rose-500' : 'text-white'}`}>
          <SmilePlus size={36} fill="currentColor" strokeWidth={0} className="drop-shadow-2xl" />
          <span className="text-[12px] font-bold mt-1 drop-shadow-md select-none">React</span>
        </button>

        <button onClick={(e) => { e.stopPropagation(); }} className="flex flex-col items-center active:scale-110 transition-transform duration-100">
          <Share2 size={36} fill="white" strokeWidth={0} className="text-white drop-shadow-2xl" />
          <span className="text-[12px] font-bold mt-1 text-white drop-shadow-md select-none">{formatStats(video.shares)}</span>
        </button>

        <div className={`mt-3 relative w-12 h-12 flex items-center justify-center transition-transform ${isPlaying ? 'animate-record-spin' : ''}`}>
           <div className="absolute inset-0 bg-gradient-to-tr from-zinc-900 to-zinc-700 rounded-full border-[10px] border-[#333] shadow-2xl flex items-center justify-center overflow-hidden">
             <img src={video.author.avatar} className="w-full h-full object-cover opacity-80" />
           </div>
           <div className="w-2.5 h-2.5 bg-[#111] rounded-full border border-zinc-700 z-10" />
        </div>
      </div>

      <div className="absolute bottom-6 left-4 right-20 z-10 pointer-events-none text-white flex flex-col gap-1">
        <div className="pointer-events-auto flex items-center gap-2" onClick={() => onOpenProfile(video.author)}>
          <h3 className="font-bold text-lg drop-shadow-lg hover:underline cursor-pointer">@{video.author.username}</h3>
        </div>
        
        {video.title && (
          <h2 className="text-xl font-black drop-shadow-xl tracking-tight leading-none mb-0.5 pointer-events-auto">
             {video.title}
          </h2>
        )}
        
        <p className="text-[14px] leading-relaxed drop-shadow-lg font-medium line-clamp-2 pointer-events-auto">
          {video.caption}
        </p>

        <div className="flex flex-wrap gap-2 mt-1 pointer-events-auto">
          {video.tags.map(tag => (
              <span key={tag} className="text-[14px] font-bold hover:text-[#fe2c55] cursor-pointer transition-colors">{tag}</span>
          ))}
        </div>

        <div className="flex items-center gap-2 mt-2 pointer-events-auto max-w-[70%]">
          <Music size={14} className="text-white shrink-0" />
          <div className="overflow-hidden relative h-4 flex-1">
              <p className="whitespace-nowrap animate-marquee-text text-[12px] font-bold uppercase tracking-wide">
                {video.musicName} — Original Audio — @{video.author.username}
              </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
