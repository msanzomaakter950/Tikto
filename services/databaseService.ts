
import { Video, User } from '../types';
import { SAMPLE_VIDEOS } from '../constants';

const VIDEOS_KEY = 'yola_talk_videos';
const USERS_KEY = 'yola_talk_users';
const CURRENT_USER_KEY = 'currentUser';
const FOLLOWS_KEY = 'yola_talk_follows'; // Stores { followerId: string, targetId: string }[]

export const databaseService = {
  getVideos: (): Video[] => {
    const stored = localStorage.getItem(VIDEOS_KEY);
    if (!stored) {
      localStorage.setItem(VIDEOS_KEY, JSON.stringify(SAMPLE_VIDEOS));
      return SAMPLE_VIDEOS;
    }
    return JSON.parse(stored);
  },

  saveVideo: (video: Video): void => {
    const videos = databaseService.getVideos();
    const updatedVideos = [video, ...videos];
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(updatedVideos));
  },

  deleteVideo: (videoId: string): void => {
    const videos = databaseService.getVideos();
    const filtered = videos.filter(v => v.id !== videoId);
    localStorage.setItem(VIDEOS_KEY, JSON.stringify(filtered));
  },

  updateVideoStats: (videoId: string, likes: number, authorId: string): void => {
    const videos = databaseService.getVideos();
    const index = videos.findIndex(v => v.id === videoId);
    if (index !== -1) {
      const diff = likes - videos[index].likes;
      videos[index].likes = likes;
      localStorage.setItem(VIDEOS_KEY, JSON.stringify(videos));

      // Update author's total likes
      const allUsers = databaseService.getAllUsers();
      const userIndex = allUsers.findIndex(u => u.id === authorId);
      if (userIndex !== -1) {
        allUsers[userIndex].totalLikes = (allUsers[userIndex].totalLikes || 0) + diff;
        localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
        
        // If current user is the author, sync current user too
        const cur = databaseService.getCurrentUser();
        if (cur && cur.id === authorId) {
          cur.totalLikes = allUsers[userIndex].totalLikes;
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(cur));
        }
      }
    }
  },

  getAllUsers: (): User[] => {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  },

  getUserById: (id: string): User | null => {
    const users = databaseService.getAllUsers();
    return users.find(u => u.id === id) || null;
  },

  saveUser: (user: User): void => {
    // Initialize stats if missing
    const userToSave = {
      ...user,
      followers: user.followers || 0,
      following: user.following || 0,
      totalLikes: user.totalLikes || 0,
      balance: user.balance || 0,
      diamonds: user.diamonds || 0
    };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userToSave));
    
    const allUsers = databaseService.getAllUsers();
    const existingIndex = allUsers.findIndex((u: User) => u.id === user.id);
    if (existingIndex > -1) allUsers[existingIndex] = userToSave;
    else allUsers.push(userToSave);
    localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));
  },

  followUser: (followerId: string, targetId: string): void => {
    if (followerId === targetId) return;
    const follows = JSON.parse(localStorage.getItem(FOLLOWS_KEY) || '[]');
    const isFollowing = follows.some((f: any) => f.followerId === followerId && f.targetId === targetId);
    
    if (!isFollowing) {
      follows.push({ followerId, targetId });
      localStorage.setItem(FOLLOWS_KEY, JSON.stringify(follows));

      // Update counts
      const allUsers = databaseService.getAllUsers();
      const followerIdx = allUsers.findIndex(u => u.id === followerId);
      const targetIdx = allUsers.findIndex(u => u.id === targetId);

      if (followerIdx !== -1) allUsers[followerIdx].following = (allUsers[followerIdx].following || 0) + 1;
      if (targetIdx !== -1) allUsers[targetIdx].followers = (allUsers[targetIdx].followers || 0) + 1;

      localStorage.setItem(USERS_KEY, JSON.stringify(allUsers));

      // Sync current user
      const cur = databaseService.getCurrentUser();
      if (cur && cur.id === followerId) {
        cur.following = (cur.following || 0) + 1;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(cur));
      }
    }
  },

  isFollowing: (followerId: string, targetId: string): boolean => {
    const follows = JSON.parse(localStorage.getItem(FOLLOWS_KEY) || '[]');
    return follows.some((f: any) => f.followerId === followerId && f.targetId === targetId);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  logout: (): void => {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};
