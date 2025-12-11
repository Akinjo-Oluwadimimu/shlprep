import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  isActive: boolean;
  onTimeUpdate: (seconds: number) => void;
  maxTime?: number;
}

export function Timer({ isActive, onTimeUpdate, maxTime = 90 }: TimerProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval: number | undefined;

    if (isActive && seconds < maxTime) {
      interval = window.setInterval(() => {
        setSeconds((prev) => {
          const newTime = prev + 1;
          onTimeUpdate(newTime);
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds, maxTime, onTimeUpdate]);

  useEffect(() => {
    if (!isActive) {
      setSeconds(0);
    }
  }, [isActive]);

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  const progress = (seconds / maxTime) * 100;
  const isWarning = seconds > maxTime * 0.75;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2">
        <Clock className={`w-5 h-5 ${isWarning ? 'text-red-600' : 'text-slate-600'}`} />
        <span className={`text-2xl font-semibold tabular-nums ${isWarning ? 'text-red-600' : 'text-slate-900'}`}>
          {minutes}:{remainingSeconds.toString().padStart(2, '0')}
        </span>
      </div>
      <div className="w-48 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-1000 ${
            isWarning ? 'bg-red-600' : 'bg-blue-600'
          }`}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <span className="text-xs text-slate-500">
        Recommended: {maxTime}s
      </span>
    </div>
  );
}
