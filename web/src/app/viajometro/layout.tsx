import { Shell } from "@/components/hybrid/shell";
import { TripProvider } from "@/components/hybrid/state";

export default function ViajometroLayout({ children }: { children: React.ReactNode }) {
  return (
    <TripProvider>
      <Shell>{children}</Shell>
    </TripProvider>
  );
}
