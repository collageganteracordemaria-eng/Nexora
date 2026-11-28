export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  thumbnail?: string;
  cover?: string;
  accent?: "violet" | "cyan" | "pink" | "lime" | "amber";
  rating?: number;
  players?: string;
  featured?: boolean;
  comingSoon?: boolean;
  tags?: string[];
}