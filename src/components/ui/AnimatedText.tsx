'use client';

// Animated text components with mask reveal effects
import { ReactNode } from 'react';
import { motion, Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
}

// Mask reveal animation
export function MaskRevealText({ 
  children, 
  className, 
  delay = 0,
  as: Component = 'h1' 
}: AnimatedTextProps) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{
          duration: 0.8,
          delay,
          ease: [0.25, 0.4, 0.25, 1],
        }}
      >
        <Component className={className}>{children}</Component>
      </motion.div>
    </div>
  );
}

// Slide up with fade
export function SlideUpText({ 
  children, 
  className, 
  delay = 0,
  as: Component = 'p' 
}: AnimatedTextProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.25, 0.4, 0.25, 1],
      }}
    >
      <Component className={className}>{children}</Component>
    </motion.div>
  );
}

// Character by character animation
interface CharacterAnimationProps {
  text: string;
  className?: string;
  delay?: number;
  staggerDelay?: number;
}

export function CharacterAnimation({ 
  text, 
  className, 
  delay = 0,
  staggerDelay = 0.03 
}: CharacterAnimationProps) {
  const characters = text.split('');
  
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: delay,
      },
    },
  };
  
  const characterVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.25, 0.4, 0.25, 1],
      },
    },
  };
  
  return (
    <motion.span
      className={cn('inline-block', className)}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {characters.map((char, index) => (
        <motion.span
          key={`${char}-${index}`}
          className="inline-block"
          variants={characterVariants}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

// Word by word animation
interface WordAnimationProps {
  text: string;
  className?: string;
  delay?: number;
  staggerDelay?: number;
}

export function WordAnimation({ 
  text, 
  className, 
  delay = 0,
  staggerDelay = 0.1 
}: WordAnimationProps) {
  const words = text.split(' ');
  
  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: delay,
      },
    },
  };
  
  const wordVariants: Variants = {
    hidden: { opacity: 0, y: 20, filter: 'blur(8px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.5,
        ease: [0.25, 0.4, 0.25, 1],
      },
    },
  };
  
  return (
    <motion.span
      className={cn('inline-flex flex-wrap gap-x-2', className)}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          variants={wordVariants}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

// Gradient animated text
export function GradientText({ 
  children, 
  className 
}: { 
  children: ReactNode; 
  className?: string;
}) {
  return (
    <span
      className={cn(
        'bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500',
        'bg-clip-text text-transparent',
        'animate-gradient-x bg-[length:200%_auto]',
        className
      )}
    >
      {children}
    </span>
  );
}

// Typing animation
interface TypingAnimationProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
}

export function TypingAnimation({ 
  text, 
  className, 
  speed = 50,
  delay = 0 
}: TypingAnimationProps) {
  return (
    <motion.span className={className}>
      {text.split('').map((char, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.01,
            delay: delay + index * (speed / 1000),
          }}
        >
          {char}
        </motion.span>
      ))}
    </motion.span>
  );
}
