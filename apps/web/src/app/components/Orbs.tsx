import { orbs } from "@fairshare/theme";
import { useColorScheme } from "../../features/shared/hooks/useColorScheme";

/**
 * Soft blurred circles of colour behind the glass, fixed to the viewport. Decorative: hidden
 * from screen readers, ignores the pointer, and disappears when transparency is reduced.
 */
export function Orbs({ scale = 1.6 }: { scale?: number }) {
  const scheme = useColorScheme();
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden reduce-transparency:hidden"
    >
      {orbs[scheme].map((o, i) => {
        const size = o.size * scale;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: size,
              height: size,
              left: `calc(${o.x * 100}% - ${size / 2}px)`,
              top: o.y * scale - size / 2,
              background: o.color,
              opacity: o.opacity,
              filter: `blur(${o.blur * scale}px)`,
            }}
          />
        );
      })}
    </div>
  );
}
