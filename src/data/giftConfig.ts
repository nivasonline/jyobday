export interface ReasonItem {
  id: number;
  colorName: 'pink' | 'lavender' | 'teal' | 'coral' | 'gold';
  balloonFill: string;
  balloonHighlight: string;
  balloonShadow: string;
  badgeBg: string;
  badgeText: string;
  borderGlow: string;
  reason: string;
  caption: string;
  imageSrc: string;
}

export const GIFT_CONFIG = {
  recipientName: 'Jyooo',
  recipientUpper: 'JYOOO',
  age: 19,
  senderName: 'Mrudula',
  monogramInitial: 'M',
  videoSrc: '/memory.mp4',
  reasons: [
    {
      id: 1,
      colorName: 'pink',
      balloonFill: '#F472B6',
      balloonHighlight: '#FBCFE8',
      balloonShadow: '#BE185D',
      badgeBg: 'bg-pink-500/20 border-pink-300/35',
      badgeText: 'text-pink-200',
      borderGlow: 'shadow-[0_10px_35px_-8px_rgba(244,114,182,0.45)]',
      reason:
        'Your laugh can turn the most chaotic, ordinary Tuesday into a core memory in five seconds flat.',
      caption: 'pure sunshine energy',
      imageSrc: '/images/reason-1.jpg',
    },
    {
      id: 2,
      colorName: 'lavender',
      balloonFill: '#C084FC',
      balloonHighlight: '#E9D5FF',
      balloonShadow: '#7E22CE',
      badgeBg: 'bg-purple-500/20 border-purple-300/35',
      badgeText: 'text-purple-200',
      borderGlow: 'shadow-[0_10px_35px_-8px_rgba(192,132,252,0.45)]',
      reason:
        'You show up with your whole heart for the people you care about—quietly, loyally, and always when it matters most.',
      caption: 'the safest place to land',
      imageSrc: '/images/reason-2.jpg',
    },
    {
      id: 3,
      colorName: 'teal',
      balloonFill: '#2DD4BF',
      balloonHighlight: '#CCFBF1',
      balloonShadow: '#0F766E',
      badgeBg: 'bg-teal-500/20 border-teal-300/35',
      badgeText: 'text-teal-200',
      borderGlow: 'shadow-[0_10px_35px_-8px_rgba(45,212,191,0.45)]',
      reason:
        'The way your eyes light up over the smallest things—good music, late-night snacks, and spontaneous adventures.',
      caption: 'favorite little moments',
      imageSrc: '/images/reason-3.jpg',
    },
    {
      id: 4,
      colorName: 'coral',
      balloonFill: '#FB7185',
      balloonHighlight: '#FFE4E6',
      balloonShadow: '#BE123C',
      badgeBg: 'bg-rose-500/20 border-rose-300/35',
      badgeText: 'text-rose-200',
      borderGlow: 'shadow-[0_10px_35px_-8px_rgba(251,113,133,0.45)]',
      reason:
        'You are effortlessly yourself—never trying to fit in anywhere because your own spark already lights up every room.',
      caption: 'unapologetically you',
      imageSrc: '/images/reason-4.jpg',
    },
    {
      id: 5,
      colorName: 'gold',
      balloonFill: '#FBBF24',
      balloonHighlight: '#FEF3C7',
      balloonShadow: '#B45309',
      badgeBg: 'bg-amber-500/20 border-amber-300/35',
      badgeText: 'text-amber-200',
      borderGlow: 'shadow-[0_10px_35px_-8px_rgba(251,191,36,0.45)]',
      reason:
        'Every single chapter with you in it gets brighter, softer, and infinitely more fun—and 19 is going to look magic on you.',
      caption: 'here’s to chapter 19',
      imageSrc: '/images/reason-5.jpg',
    },
  ] as ReasonItem[],
  letter: {
    salutation: 'Dear Jyooo,',
    paragraphs: [
      'Happy 19th birthday! It feels surreal watching you step into the last year of your teens—still carrying that effortless warmth, sharp humor, and quiet kind of magic that makes everyone around you feel instantly at home.',
      'Thank you for every late-night ramble, every dramatic storytime, every laugh until we couldn’t breathe, and every moment you made lighter just by being there. Life genuinely feels softer and brighter with you in my corner.',
      'For 19, I hope this year spoils you with big wins, gentle mornings, playlists you never get tired of, and people who love you half as fiercely as you deserve.',
      'No matter where this next chapter takes you, I’m always cheering the loudest for you.',
    ],
    closing: 'With all my love,',
    signature: '— Mrudula',
  },
};
