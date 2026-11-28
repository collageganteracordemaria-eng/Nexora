import { BootLoader } from "@/components/ui/Boot";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <BootLoader label="Carregant…" />
    </div>
  );
}
