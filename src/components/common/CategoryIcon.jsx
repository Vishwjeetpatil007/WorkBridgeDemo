import {
  Zap,
  Wrench,
  Hammer,
  Flame,
  Cog,
  Paintbrush,
  Settings,
  BrickWall,
  Wind,
  Briefcase,
} from 'lucide-react';

const ICON_MAP = {
  Zap,
  Wrench,
  Hammer,
  Flame,
  Cog,
  Paintbrush,
  Settings,
  BrickWall,
  Wind,
  Briefcase,
};

export function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
