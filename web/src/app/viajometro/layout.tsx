import { CatalogProvider } from "@/components/hybrid/catalog";
import { Shell } from "@/components/hybrid/shell";
import { TripProvider } from "@/components/hybrid/state";
import { MotionRoot } from "@/components/motion/motion-root";
import { loadCatalog } from "@/lib/tuc/catalog-server";

export default async function ViajometroLayout({ children }: { children: React.ReactNode }) {
  return (
    <CatalogProvider initial={await loadCatalog()}>
      <TripProvider>
        <MotionRoot>
          <Shell>{children}</Shell>
        </MotionRoot>
      </TripProvider>
    </CatalogProvider>
  );
}
