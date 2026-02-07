// Framer Motion animation variants for cinematic effects

import { Variants, Transition } from 'framer-motion';

// Spring configurations
export const springConfig = {
  default: { type: 'spring', stiffness: 400, damping: 30 },
  gentle: { type: 'spring', stiffness: 200, damping: 20 },
  bouncy: { type: 'spring', stiffness: 500, damping: 25 },
  stiff: { type: 'spring', stiffness: 600, damping: 35 },
} as const;

// Fade variants
export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

// Slide up with fade (for text reveals)
export const slideUpVariants: Variants = {
  hidden: { 
    opacity: 0, 
    y: 40,
    filter: 'blur(10px)',
  },
  visible: { 
    opacity: 1, 
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.6,
      ease: [0.25, 0.4, 0.25, 1],
    },
  },
  exit: { 
    opacity: 0, 
    y: -20,
    filter: 'blur(10px)',
    transition: { duration: 0.3 },
  },
};

// Mask reveal animation for headings
export const maskRevealVariants: Variants = {
  hidden: { 
    clipPath: 'inset(100% 0% 0% 0%)',
    y: 20,
  },
  visible: { 
    clipPath: 'inset(0% 0% 0% 0%)',
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.4, 0.25, 1],
    },
  },
};

// Scale variants for cards
export const scaleVariants: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.9,
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: springConfig.default,
  },
  hover: { 
    scale: 1.02,
    transition: springConfig.gentle,
  },
  tap: { 
    scale: 0.98,
    transition: springConfig.stiff,
  },
};

// Stagger container for child animations
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// Stagger item variants
export const staggerItemVariants: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20,
    scale: 0.95,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.4, 0.25, 1],
    },
  },
};

// AI Pod slide-in animation
export const aiPodVariants: Variants = {
  hidden: { 
    opacity: 0,
    x: 100,
    scale: 0.95,
  },
  visible: { 
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: { 
    opacity: 0,
    x: 100,
    scale: 0.95,
    transition: {
      duration: 0.3,
    },
  },
};

// Sidebar collapse animation
export const sidebarVariants: Variants = {
  expanded: { 
    width: 280,
    transition: springConfig.default,
  },
  collapsed: { 
    width: 80,
    transition: springConfig.default,
  },
};

// Glow pulse animation for active states
export const glowPulseVariants: Variants = {
  idle: {
    boxShadow: '0 0 0 0 rgba(6, 182, 212, 0)',
  },
  active: {
    boxShadow: [
      '0 0 20px 0 rgba(6, 182, 212, 0.3)',
      '0 0 40px 10px rgba(6, 182, 212, 0.2)',
      '0 0 20px 0 rgba(6, 182, 212, 0.3)',
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Hero card 3D transform animation
export const hero3DVariants = {
  initial: {
    rotateX: 0,
    scale: 0.85,
    y: 0,
  },
  scrolled: (scrollProgress: number) => ({
    rotateX: scrollProgress * -15,
    scale: 0.85 + scrollProgress * 0.15,
    y: scrollProgress * -50,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 30,
    },
  }),
};

// Chat message animation
export const messageVariants: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20,
    scale: 0.95,
  },
  visible: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
    },
  },
};

// Typing indicator animation
export const typingIndicatorVariants: Variants = {
  animate: {
    y: [0, -5, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Layout transition configuration
export const layoutTransition: Transition = {
  type: 'spring',
  stiffness: 350,
  damping: 30,
};

// Page transition variants
export const pageTransitionVariants: Variants = {
  initial: { 
    opacity: 0,
    y: 20,
    filter: 'blur(10px)',
  },
  animate: { 
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.4,
      ease: [0.25, 0.4, 0.25, 1],
    },
  },
  exit: { 
    opacity: 0,
    y: -20,
    filter: 'blur(10px)',
    transition: {
      duration: 0.3,
    },
  },
};

// Button hover glow
export const buttonGlowVariants: Variants = {
  rest: {
    boxShadow: '0 0 0 0 rgba(6, 182, 212, 0)',
  },
  hover: {
    boxShadow: '0 0 30px 5px rgba(6, 182, 212, 0.3)',
    transition: {
      duration: 0.3,
    },
  },
};

// Icon spin animation
export const iconSpinVariants: Variants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};
