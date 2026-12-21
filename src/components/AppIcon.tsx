import {
  Camera,
  MessageSquare,
  PlaySquare,
  Music2,
  MessageCircle,
  Mail,
  Share2,
  Globe,
  Tv,
  Headphones,
  ShoppingBag,
  Gamepad2,
} from 'lucide-react';
import type { BlockableApp } from '../types';

interface AppIconProps {
  iconKey: BlockableApp['iconKey'];
  className?: string;
}

export function AppIcon({ iconKey, className = 'w-5 h-5' }: AppIconProps) {
  switch (iconKey) {
    case 'camera':
      return <Camera className={className} />;
    case 'message':
      return <MessageSquare className={className} />;
    case 'video':
      return <PlaySquare className={className} />;
    case 'music':
      return <Music2 className={className} />;
    case 'chat':
      return <MessageCircle className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'share':
      return <Share2 className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'tv':
      return <Tv className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'shopping':
      return <ShoppingBag className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
  }
}

export function AppIconByName({
  name,
  className = 'w-4 h-4',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'Instagram':
      return <Camera className={className} />;
    case 'Threads':
      return <MessageSquare className={className} />;
    case 'YouTube':
      return <PlaySquare className={className} />;
    case 'TikTok':
      return <Music2 className={className} />;
    case 'LINE':
      return <MessageCircle className={className} />;
    case 'Gmail':
      return <Mail className={className} />;
    default:
      return <Globe className={className} />;
  }
}
