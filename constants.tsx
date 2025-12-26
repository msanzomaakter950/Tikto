
import { Video } from './types';

export const SAMPLE_VIDEOS: Video[] = [
  {
    id: '1',
    url: 'https://cdn.pixabay.com/video/2023/10/21/185934-877233814_tiny.mp4',
    author: {
      id: 'u1',
      username: 'city_vibes',
      avatar: 'https://picsum.photos/seed/u1/100/100',
    },
    caption: 'Tokyo nights are something else! 🌃✨ #tokyo #nightlife',
    tags: ['#tokyo', '#night', '#vibes'],
    likes: 12400,
    comments: 890,
    shares: 450,
    musicName: 'Neon City - Lofi Beats',
    duration: 15,
  },
  {
    id: '2',
    url: 'https://cdn.pixabay.com/video/2021/04/12/70796-537335623_tiny.mp4',
    author: {
      id: 'u2',
      username: 'nature_explorer',
      avatar: 'https://picsum.photos/seed/u2/100/100',
    },
    caption: 'Found this hidden waterfall today. Nature is healing. 🌿🌊',
    tags: ['#nature', '#adventure', '#peace'],
    likes: 45000,
    comments: 1200,
    shares: 3200,
    musicName: 'Forest Echoes - Ambient',
    duration: 20,
  },
  {
    id: '3',
    url: 'https://cdn.pixabay.com/video/2020/09/20/50547-461975932_tiny.mp4',
    author: {
      id: 'u3',
      username: 'skater_pro',
      avatar: 'https://picsum.photos/seed/u3/100/100',
    },
    caption: 'New trick alert! 🛹🔥 #skateboarding #tricks',
    tags: ['#skate', '#sport', '#fail'],
    likes: 8200,
    comments: 150,
    shares: 80,
    musicName: 'Skate or Die - Punk Rock',
    duration: 10,
  }
];
