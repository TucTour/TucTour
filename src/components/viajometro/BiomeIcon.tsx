import { CloudFog, Droplets, Landmark, Mountain, Waves } from "lucide-react";
import type { BiomeIconName } from "@/lib/viajometro/biome-adapter";

interface BiomeIconProps {
  iconName: BiomeIconName;
  className?: string;
}

export function BiomeIcon({ iconName, className = "h-4 w-4" }: BiomeIconProps) {
  switch (iconName) {
    case "waves":
      return <Waves className={className} aria-hidden="true" />;
    case "cloud-fog":
      return <CloudFog className={className} aria-hidden="true" />;
    case "droplets":
      return <Droplets className={className} aria-hidden="true" />;
    case "mountain":
      return <Mountain className={className} aria-hidden="true" />;
    case "landmark":
      return <Landmark className={className} aria-hidden="true" />;
  }
}
