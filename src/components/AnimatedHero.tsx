import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';

export function AnimatedHero() {
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    const sequence = [
      { line1: 'WE', line2: '', delay: 0 },
      { line1: 'WE', line2: 'CREATE', delay: 300 },
      { line1: 'WE', line2: 'CREATE PORTFOLIOS', delay: 300 },
      { line1: 'WE', line2: 'CREATE COMMUNITIES', delay: 100 },
      { line1: 'WE', line2: 'CREATE RESTAURANTS', delay: 100 },
      { line1: 'WE', line2: 'CREATE BLOGS', delay: 100 },
      { line1: 'WE', line2: 'CREATE COMMUNITIES', delay: 100 },
      { line1: 'WE', line2: 'CREATE ENTREPRENEURS', delay: 100 },
      { line1: 'WE', line2: 'CREATE EVERYONE', delay: 100 }
    ];

    let timeoutId: number;
    let currentIndex = 0;

    const animate = () => {
      if (currentIndex < sequence.length) {
        timeoutId = setTimeout(() => {
          setLine1(sequence[currentIndex].line1);
          setLine2(sequence[currentIndex].line2);
          currentIndex++;
          animate();
        }, sequence[currentIndex].delay) as unknown as number;
      } else {
        setAnimationComplete(true);
      }
    };

    animate();

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="relative">
      <div className={`transition-opacity duration-500 ${animationComplete ? 'opacity-100' : 'opacity-0'}`}>
        <div className="font-black text-6xl sm:text-7xl lg:text-8xl text-white tracking-tight leading-tight mb-8" style={{ fontFamily: 'Arial Black, sans-serif', textTransform: 'uppercase' }}>
          <div>{line1}</div>
          <div className="flex items-center gap-4">
            {line2}
            {animationComplete && <Star className="w-12 h-12 fill-white text-white flex-shrink-0" />}
          </div>
        </div>
      </div>
    </div>
  );
}
