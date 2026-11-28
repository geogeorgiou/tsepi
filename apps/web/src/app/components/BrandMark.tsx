import { brandMark, cn } from "@fairshare/theme/recipes";

export function BrandMark() {
  const mark = brandMark();
  return (
    <div className="flex shrink-0 items-center gap-2.5 px-2 pt-1 pb-4.5 max-[839px]:py-0 max-[839px]:pr-3">
      <span
        aria-hidden="true"
        className={cn(mark.root(), mark.label(), "size-9 rounded-md font-extrabold")}
      >
        ⅓
      </span>
      <span className="text-lg font-bold tracking-tight">Fairshare</span>
    </div>
  );
}
