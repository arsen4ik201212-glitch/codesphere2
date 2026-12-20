import { BookOpen, Flame, Footprints, Medal, Puzzle, Rocket, Trophy, Zap, Award, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  rocket: Rocket, footprints: Footprints, "book-open": BookOpen, medal: Medal, puzzle: Puzzle, trophy: Trophy, flame: Flame, zap: Zap,
};

export function AchievementIcon({ name, size = 20 }: { name: string; size?: number }) {
  const Icon = icons[name] ?? Award;
  return <Icon size={size} />;
}
