import React from 'react';

interface SpriteProps {
  className?: string;
}

/** Cute smiling Farmer in straw hat and blue overalls */
export const FarmerSprite: React.FC<SpriteProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Hat brim & crown */}
    <ellipse cx="32" cy="20" rx="22" ry="6" fill="#FAC602" stroke="#18223D" strokeWidth="2.5" />
    <path d="M20 19 C20 9, 44 9, 44 19 Z" fill="#FDE047" stroke="#18223D" strokeWidth="2.5" />
    <path d="M20 17 H44" stroke="#E11D48" strokeWidth="3" />
    {/* Face */}
    <circle cx="32" cy="30" r="10.5" fill="#FDBA74" stroke="#18223D" strokeWidth="2.5" />
    <circle cx="28.5" cy="29" r="1.6" fill="#18223D" />
    <circle cx="35.5" cy="29" r="1.6" fill="#18223D" />
    <path d="M28.5 34 Q32 37 35.5 34" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
    {/* Overalls */}
    <path d="M19 56 C19 44, 45 44, 45 56 Z" fill="#1474E0" stroke="#18223D" strokeWidth="2.5" />
    <rect x="24" y="42" width="4" height="8" rx="1.5" fill="#1474E0" stroke="#18223D" strokeWidth="2" />
    <rect x="36" y="42" width="4" height="8" rx="1.5" fill="#1474E0" stroke="#18223D" strokeWidth="2" />
    <circle cx="26" cy="48" r="1.4" fill="#FAC602" />
    <circle cx="38" cy="48" r="1.4" fill="#FAC602" />
  </svg>
);

/** Cheeky orange Fox with fluffy white-tipped tail */
export const FoxSprite: React.FC<SpriteProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Fluffy Tail */}
    <path d="M42 46 C56 46, 58 29, 49 27 C43 29, 41 37, 42 46 Z" fill="#F97316" stroke="#18223D" strokeWidth="2.5" />
    <path d="M51 31 C55 30, 56 27, 49 27 C46 28, 47 31, 51 31 Z" fill="#FFFFFF" />
    {/* Ears */}
    <polygon points="18,22 14,9 26,16" fill="#EA580C" stroke="#18223D" strokeWidth="2.5" strokeLinejoin="round" />
    <polygon points="44,22 48,9 36,16" fill="#EA580C" stroke="#18223D" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Body */}
    <ellipse cx="31" cy="45" rx="12" ry="11" fill="#F97316" stroke="#18223D" strokeWidth="2.5" />
    <ellipse cx="31" cy="47" rx="6" ry="7" fill="#FFF7ED" />
    {/* Head */}
    <path d="M16 27 C16 17, 46 17, 46 27 C46 34, 38 39, 31 39 C24 39, 16 34, 16 27 Z" fill="#F97316" stroke="#18223D" strokeWidth="2.5" />
    <path d="M18 30 Q31 39 44 30 Q38 38 31 38 Q24 38 18 30 Z" fill="#FFFFFF" />
    <circle cx="25" cy="27" r="2" fill="#18223D" />
    <circle cx="37" cy="27" r="2" fill="#18223D" />
    <circle cx="31" cy="34" r="2.6" fill="#18223D" />
  </svg>
);

/** Cute white Goose with bright orange beak & flapping wing */
export const GooseSprite: React.FC<SpriteProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Legs */}
    <path d="M27 49 L25 57 M37 49 L39 57" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
    {/* Body */}
    <ellipse cx="32" cy="42" rx="15" ry="11" fill="#FFFFFF" stroke="#18223D" strokeWidth="2.5" />
    <path d="M24 39 C30 35, 40 37, 42 43" fill="#E2E8F0" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
    {/* Neck & Head */}
    <path d="M22 38 C20 26, 20 14, 28 13 C34 12, 37 17, 35 23 C33 27, 32 32, 32 37 Z" fill="#FFFFFF" stroke="#18223D" strokeWidth="2.5" />
    {/* Beak */}
    <path d="M34 17 L46 20 L34 23 Z" fill="#F97316" stroke="#18223D" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="29" cy="18" r="2" fill="#18223D" />
    <circle cx="29.6" cy="17.3" r="0.7" fill="#FFFFFF" />
  </svg>
);

/** Adorable smiling Cartoon Goat with horns, floppy ears & goatee */
export const GoatSprite: React.FC<SpriteProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Curved Horns */}
    <path d="M23 18 C18 8, 11 10, 14 16" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
    <path d="M41 18 C46 8, 53 10, 50 16" fill="none" stroke="#B45309" strokeWidth="4" strokeLinecap="round" />
    {/* Floppy Ears */}
    <ellipse cx="16" cy="26" rx="6" ry="3.5" transform="rotate(-20 16 26)" fill="#E2E8F0" stroke="#18223D" strokeWidth="2.2" />
    <ellipse cx="48" cy="26" rx="6" ry="3.5" transform="rotate(20 48 26)" fill="#E2E8F0" stroke="#18223D" strokeWidth="2.2" />
    {/* Body */}
    <ellipse cx="32" cy="46" rx="13" ry="10" fill="#F8FAFC" stroke="#18223D" strokeWidth="2.5" />
    {/* Head */}
    <ellipse cx="32" cy="28" rx="12" ry="11" fill="#FFFFFF" stroke="#18223D" strokeWidth="2.5" />
    {/* Goatee */}
    <path d="M29 39 L32 45 L35 39 Z" fill="#CBD5E1" stroke="#18223D" strokeWidth="2" strokeLinejoin="round" />
    {/* Eyes & Muzzle */}
    <circle cx="27" cy="26" r="2.2" fill="#18223D" />
    <circle cx="37" cy="26" r="2.2" fill="#18223D" />
    <ellipse cx="32" cy="33" rx="6" ry="4" fill="#FDE68A" />
    <circle cx="29.8" cy="32.5" r="1.2" fill="#18223D" />
    <circle cx="34.2" cy="32.5" r="1.2" fill="#18223D" />
    <path d="M29.5 35.5 Q32 37.5 34.5 35.5" fill="none" stroke="#18223D" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Plump burlap Bag of Beans with fresh green leaf */
export const BeansSprite: React.FC<SpriteProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Sack top tied */}
    <path d="M24 14 L28 22 L36 22 L40 14 Q32 10 24 14 Z" fill="#D97706" stroke="#18223D" strokeWidth="2.5" />
    <rect x="26" y="21" width="12" height="4" rx="2" fill="#B45309" stroke="#18223D" strokeWidth="2" />
    {/* Sack body */}
    <path d="M18 48 C15 36, 22 25, 32 25 C42 25, 49 36, 46 48 C44 54, 20 54, 18 48 Z" fill="#F59E0B" stroke="#18223D" strokeWidth="2.5" />
    {/* Cute green bean emblem */}
    <ellipse cx="32" cy="39" rx="7" ry="5" fill="#53CE17" stroke="#18223D" strokeWidth="2" />
    <path d="M32 34 C35 28, 41 28, 38 33" fill="#53CE17" stroke="#18223D" strokeWidth="1.8" />
    <circle cx="29.5" cy="38.5" r="1" fill="#18223D" />
    <circle cx="34.5" cy="38.5" r="1" fill="#18223D" />
  </svg>
);

/** Clean curved wooden river boat inspired by playful river crossing puzzle stages */
export const BoatSprite: React.FC<SpriteProps> = ({ className = 'w-36 h-14' }) => (
  <svg viewBox="0 0 180 64" className={className} aria-hidden="true">
    {/* Boat hull */}
    <path
      d="M10 16 H170 C166 44, 146 56, 90 56 C34 56, 14 44, 10 16 Z"
      fill="#8B5A2B"
      stroke="#18223D"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
    {/* Deck plank rim */}
    <rect x="8" y="12" width="164" height="8" rx="4" fill="#B4763E" stroke="#18223D" strokeWidth="3" />
    {/* Subtle plank highlight */}
    <path d="M34 36 H146" stroke="#6B421D" strokeWidth="3" strokeLinecap="round" />
    {/* Water ripples */}
    <path d="M24 60 Q45 57 66 60 M114 60 Q135 57 156 60" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
  </svg>
);

/** Cheerful Explorer in blue cap (Missionaries side) */
export const ExplorerSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M18 55 C18 42, 46 42, 46 55 Z" fill="#1474E0" stroke="#18223D" strokeWidth="2.5" />
    <circle cx="32" cy="29" r="11" fill="#FDBA74" stroke="#18223D" strokeWidth="2.5" />
    {/* Explorer cap */}
    <path d="M21 24 C21 13, 43 13, 43 24 Z" fill="#1474E0" stroke="#18223D" strokeWidth="2.5" />
    <path d="M35 24 H48" stroke="#18223D" strokeWidth="3" strokeLinecap="round" />
    <circle cx="28" cy="29" r="1.7" fill="#18223D" />
    <circle cx="36" cy="29" r="1.7" fill="#18223D" />
    <path d="M28.5 33.5 Q32 36.5 35.5 33.5" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Playful purple/gold Island Guardian (Cannibals / Guards side) */
export const GuardianSprite: React.FC<SpriteProps> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Crown feathers */}
    <path d="M26 16 L22 7 M32 15 L32 6 M38 16 L42 7" stroke="#FAC602" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M18 55 C18 42, 46 42, 46 55 Z" fill="#F59E0B" stroke="#18223D" strokeWidth="2.5" />
    <circle cx="32" cy="29" r="11" fill="#FB923C" stroke="#18223D" strokeWidth="2.5" />
    {/* Headband */}
    <rect x="21" y="19" width="22" height="5" rx="2" fill="#FAC602" stroke="#18223D" strokeWidth="2" />
    <circle cx="28" cy="29" r="1.8" fill="#18223D" />
    <circle cx="36" cy="29" r="1.8" fill="#18223D" />
    <path d="M28 34 L32 32.5 L36 34" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Engineer Hiker with hard hat for Bridge & Torch */
export const HikerSprite: React.FC<SpriteProps & { color?: string }> = ({
  className = 'w-10 h-10',
  color = '#53CE17',
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M18 55 C18 42, 46 42, 46 55 Z" fill={color} stroke="#18223D" strokeWidth="2.5" />
    <circle cx="32" cy="29" r="11" fill="#FDE68A" stroke="#18223D" strokeWidth="2.5" />
    {/* Hard hat */}
    <path d="M20 24 C20 13, 44 13, 44 24 Z" fill="#FAC602" stroke="#18223D" strokeWidth="2.5" />
    <rect x="17" y="23" width="30" height="4" rx="2" fill="#EAB308" stroke="#18223D" strokeWidth="2" />
    <circle cx="28" cy="30" r="1.7" fill="#18223D" />
    <circle cx="36" cy="30" r="1.7" fill="#18223D" />
    <path d="M29 34.5 Q32 37 35 34.5" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Glowing Cartoon Torch */
export const TorchSprite: React.FC<SpriteProps> = ({ className = 'w-8 h-10' }) => (
  <svg viewBox="0 0 48 64" className={className} aria-hidden="true">
    <path d="M24 6 C14 18, 14 28, 24 31 C34 28, 34 18, 24 6 Z" fill="#F97316" stroke="#18223D" strokeWidth="2.2" />
    <path d="M24 14 C19 21, 19 27, 24 29 C29 27, 29 21, 24 14 Z" fill="#FAC602" />
    <path d="M19 31 H29 L26 57 H22 Z" fill="#8B5A2B" stroke="#18223D" strokeWidth="2.4" strokeLinejoin="round" />
  </svg>
);

/** Bright Sports Car / Grand Prize for Monty Hall */
export const PrizeCarSprite: React.FC<SpriteProps> = ({ className = 'w-14 h-12' }) => (
  <svg viewBox="0 0 72 56" className={className} aria-hidden="true">
    {/* Sparkles */}
    <path d="M12 12 L14 8 L16 12 L20 14 L16 16 L14 20 L12 16 L8 14 Z" fill="#FAC602" />
    <path d="M56 10 L57.5 7 L59 10 L62 11.5 L59 13 L57.5 16 L56 13 L53 11.5 Z" fill="#FAC602" />
    {/* Cabin & Body */}
    <path d="M18 30 L26 17 H46 L54 30 Z" fill="#E0F2FE" stroke="#18223D" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="8" y="28" width="56" height="14" rx="6" fill="#53CE17" stroke="#18223D" strokeWidth="2.5" />
    {/* Wheels */}
    <circle cx="21" cy="42" r="6.5" fill="#18223D" />
    <circle cx="21" cy="42" r="2.8" fill="#E2E8F0" />
    <circle cx="51" cy="42" r="6.5" fill="#18223D" />
    <circle cx="51" cy="42" r="2.8" fill="#E2E8F0" />
    <rect x="57" y="32" width="5" height="4" rx="1" fill="#FAC602" />
  </svg>
);

/** Friendly Barber Character (sleeping vs cutting scissors) */
export const BarberSprite: React.FC<SpriteProps & { sleeping?: boolean }> = ({
  className = 'w-14 h-14',
  sleeping = false,
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M16 56 C16 42, 48 42, 48 56 Z" fill="#FFFFFF" stroke="#18223D" strokeWidth="2.5" />
    <path d="M28 45 L32 49 L36 45" fill="#E11D48" stroke="#18223D" strokeWidth="1.8" />
    <circle cx="32" cy="27" r="12" fill="#FDBA74" stroke="#18223D" strokeWidth="2.5" />
    {/* Hair */}
    <path d="M20 24 C20 13, 44 13, 44 24 C40 19, 24 19, 20 24 Z" fill="#334155" stroke="#18223D" strokeWidth="2" />
    {sleeping ? (
      <>
        <path d="M25 27 Q27.5 29.5 30 27" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
        <path d="M34 27 Q36.5 29.5 39 27" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
        <text x="45" y="15" fill="#1474E0" fontSize="11" fontWeight="900" fontFamily="sans-serif">Z</text>
        <text x="51" y="9" fill="#1474E0" fontSize="8" fontWeight="900" fontFamily="sans-serif">z</text>
      </>
    ) : (
      <>
        <circle cx="27.5" cy="26.5" r="1.8" fill="#18223D" />
        <circle cx="36.5" cy="26.5" r="1.8" fill="#18223D" />
      </>
    )}
    {/* Handlebar Mustache */}
    <path d="M24 33 Q28 30 32 33 Q36 30 40 33" fill="none" stroke="#18223D" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

/** Waiting Room Patron */
export const CustomerSprite: React.FC<SpriteProps & { index?: number }> = ({
  className = 'w-9 h-9',
  index = 0,
}) => {
  const shirts = ['#1474E0', '#FAC602', '#53CE17', '#F97316', '#8B5CF6', '#EC4899'];
  const shirt = shirts[index % shirts.length];
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M18 55 C18 42, 46 42, 46 55 Z" fill={shirt} stroke="#18223D" strokeWidth="2.5" />
      <circle cx="32" cy="28" r="11" fill="#FDE68A" stroke="#18223D" strokeWidth="2.5" />
      <path d="M22 23 C24 14, 40 14, 42 23" fill="#475569" stroke="#18223D" strokeWidth="2" />
      <circle cx="28" cy="28" r="1.7" fill="#18223D" />
      <circle cx="36" cy="28" r="1.7" fill="#18223D" />
      <path d="M28.5 33 Q32 35.5 35.5 33" fill="none" stroke="#18223D" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

/** Galloping Cartoon Pony / Racehorse */
export const HorseSprite: React.FC<SpriteProps & { coat?: string }> = ({
  className = 'w-8 h-8',
  coat = '#B45309',
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Mane */}
    <path d="M26 16 C20 20, 19 28, 22 33" fill="none" stroke="#18223D" strokeWidth="5" strokeLinecap="round" />
    {/* Ears */}
    <polygon points="31,15 34,7 38,15" fill={coat} stroke="#18223D" strokeWidth="2.2" strokeLinejoin="round" />
    {/* Head & Neck */}
    <path d="M22 46 L25 22 C26 15, 36 13, 41 18 L51 24 C54 27, 51 33, 45 32 L38 30 L38 46 Z" fill={coat} stroke="#18223D" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Eye */}
    <circle cx="38" cy="21" r="1.8" fill="#18223D" />
    {/* Muzzle stripe */}
    <ellipse cx="49" cy="27" rx="3" ry="2.2" fill="#FDE68A" />
  </svg>
);

/** Playful Cartoon Monkey */
export const MonkeySprite: React.FC<SpriteProps> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <path d="M46 42 C57 42, 57 25, 48 25" fill="none" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="17" cy="26" r="6" fill="#B45309" stroke="#18223D" strokeWidth="2.2" />
    <circle cx="47" cy="26" r="6" fill="#B45309" stroke="#18223D" strokeWidth="2.2" />
    <ellipse cx="32" cy="44" rx="11" ry="10" fill="#92400E" stroke="#18223D" strokeWidth="2.5" />
    <circle cx="32" cy="26" r="12" fill="#92400E" stroke="#18223D" strokeWidth="2.5" />
    <ellipse cx="32" cy="30" rx="8.5" ry="6.5" fill="#FDE68A" />
    <circle cx="28" cy="25" r="2" fill="#18223D" />
    <circle cx="36" cy="25" r="2" fill="#18223D" />
    <path d="M28.5 31.5 Q32 34.5 35.5 31.5" fill="none" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Friendly AI Robot with reactive visor mood */
export const RobotSprite: React.FC<SpriteProps & { mood?: 'happy' | 'alert' }> = ({
  className = 'w-12 h-12',
  mood = 'happy',
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <line x1="32" y1="8" x2="32" y2="16" stroke="#18223D" strokeWidth="3" />
    <circle cx="32" cy="7" r="4" fill={mood === 'alert' ? '#E11D48' : '#FAC602'} stroke="#18223D" strokeWidth="2" />
    {/* Head */}
    <rect x="14" y="16" width="36" height="26" rx="8" fill="#1474E0" stroke="#18223D" strokeWidth="2.5" />
    {/* Visor */}
    <rect x="20" y="22" width="24" height="12" rx="4" fill="#18223D" />
    <circle cx="27" cy="28" r="2.6" fill={mood === 'alert' ? '#F43F5E' : '#53CE17'} />
    <circle cx="37" cy="28" r="2.6" fill={mood === 'alert' ? '#F43F5E' : '#53CE17'} />
    {/* Body */}
    <rect x="20" y="44" width="24" height="12" rx="4" fill="#94A3B8" stroke="#18223D" strokeWidth="2.5" />
    <rect x="27" y="48" width="10" height="4" rx="1.5" fill="#FAC602" />
  </svg>
);

/** Tiny Cheerful Cartoon Ant */
export const AntSprite: React.FC<SpriteProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* Legs */}
    <path d="M24 41 L19 52 M33 41 L32 52 M40 41 L46 52" stroke="#18223D" strokeWidth="2.5" strokeLinecap="round" />
    {/* Antennae */}
    <path d="M44 22 L49 13 M48 24 L56 18" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
    {/* Segments */}
    <ellipse cx="18" cy="36" rx="9" ry="7" fill="#1474E0" stroke="#18223D" strokeWidth="2.4" />
    <circle cx="31" cy="35" r="6" fill="#3B82F6" stroke="#18223D" strokeWidth="2.4" />
    <circle cx="44" cy="29" r="7.5" fill="#1474E0" stroke="#18223D" strokeWidth="2.4" />
    <circle cx="46" cy="27.5" r="1.7" fill="#FFFFFF" />
    <circle cx="46.5" cy="27.5" r="0.9" fill="#18223D" />
  </svg>
);

/** Commander / General with Plumed Helmet */
export const GeneralSprite: React.FC<SpriteProps & { role?: 'blue' | 'gold' | 'red' }> = ({
  className = 'w-10 h-10',
  role = 'blue',
}) => {
  const armor = role === 'red' ? '#E11D48' : role === 'gold' ? '#FAC602' : '#1474E0';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Plume */}
      <path d="M24 14 C28 5, 40 7, 42 15" fill={armor} stroke="#18223D" strokeWidth="2.2" />
      <path d="M18 55 C18 42, 46 42, 46 55 Z" fill={armor} stroke="#18223D" strokeWidth="2.5" />
      <circle cx="32" cy="30" r="10.5" fill="#FDE68A" stroke="#18223D" strokeWidth="2.5" />
      {/* Helmet */}
      <path d="M20 26 C20 15, 44 15, 44 26 Z" fill="#94A3B8" stroke="#18223D" strokeWidth="2.5" />
      <circle cx="28.5" cy="30" r="1.7" fill="#18223D" />
      <circle cx="35.5" cy="30" r="1.7" fill="#18223D" />
      <path d="M29 35 H35" stroke="#18223D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
