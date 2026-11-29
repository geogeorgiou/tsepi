import { Mark } from "#shared/components/Mark";

export function BrandMark() {
  return (
    <div className="flex shrink-0 items-center gap-2.5 px-2 pt-1 pb-4.5 max-[839px]:py-0 max-[839px]:pr-3">
      <Mark size={36} radius={24} className="shrink-0" />
      <span className="text-lg font-bold tracking-tight">Tsepi</span>
    </div>
  );
}
