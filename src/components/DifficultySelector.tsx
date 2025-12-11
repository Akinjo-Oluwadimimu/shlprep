import { Zap, Flame, Crown } from 'lucide-react';

interface DifficultySelectorProps {
  onSelect: (difficulty: 'easy' | 'medium' | 'hard') => void;
}

export function DifficultySelector({ onSelect }: DifficultySelectorProps) {
  const difficulties = [
    {
      level: 'easy' as const,
      title: 'Easy',
      description: 'Basic deductive reasoning',
      time: '60 seconds per question',
      icon: Zap,
      color: 'green',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      hoverBorder: 'hover:border-green-500',
      textColor: 'text-green-700',
      iconBg: 'bg-green-100',
    },
    {
      level: 'medium' as const,
      title: 'Medium',
      description: 'Intermediate logical challenges',
      time: '90 seconds per question',
      icon: Flame,
      color: 'amber',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      hoverBorder: 'hover:border-amber-500',
      textColor: 'text-amber-700',
      iconBg: 'bg-amber-100',
    },
    {
      level: 'hard' as const,
      title: 'Hard',
      description: 'Advanced reasoning scenarios',
      time: '120 seconds per question',
      icon: Crown,
      color: 'red',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      hoverBorder: 'hover:border-red-500',
      textColor: 'text-red-700',
      iconBg: 'bg-red-100',
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto p-8">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-slate-900 mb-4">Select Difficulty Level</h2>
        <p className="text-lg text-slate-600">
          Choose the appropriate difficulty to match your preparation needs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {difficulties.map((diff) => {
          const Icon = diff.icon;
          return (
            <button
              key={diff.level}
              onClick={() => onSelect(diff.level)}
              className={`${diff.bgColor} border-2 ${diff.borderColor} ${diff.hoverBorder} rounded-xl p-8 transition-all hover:shadow-xl hover:scale-105 text-left`}
            >
              <div className={`${diff.iconBg} w-14 h-14 rounded-lg flex items-center justify-center mb-4`}>
                <Icon className={`w-8 h-8 ${diff.textColor}`} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">{diff.title}</h3>
              <p className="text-slate-600 mb-4">{diff.description}</p>
              <div className={`text-sm font-medium ${diff.textColor}`}>{diff.time}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
