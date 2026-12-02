import { Skia, TextAlign, type SkImage } from "@shopify/react-native-skia";
import { useTsepi } from "@tsepi/core/react";
import { useT } from "@tsepi/i18n";
import { AccessibilityInfo } from "react-native";
import { CannonConfetti } from "react-native-fast-confetti";

const START_DELAY_MS = 200;
const PIECES_PER_CANNON = 35;
const EMOJI_TEXTURE_PX = 256;

function drawEmoji(emoji: string): SkImage | null {
  const surface = Skia.Surface.MakeOffscreen(EMOJI_TEXTURE_PX, EMOJI_TEXTURE_PX);
  if (!surface) return null;
  const paragraph = Skia.ParagraphBuilder.Make({ textAlign: TextAlign.Center })
    .pushStyle({ fontSize: EMOJI_TEXTURE_PX * 0.8 })
    .addText(emoji)
    .build();
  paragraph.layout(EMOJI_TEXTURE_PX);
  paragraph.paint(surface.getCanvas(), 0, (EMOJI_TEXTURE_PX - paragraph.getHeight()) / 2);
  surface.flush();
  return surface.makeImageSnapshot().makeNonTextureImage();
}

const textures = new Map<string, SkImage | null>();

function emojiTexture(emoji: string): SkImage | null {
  if (!textures.has(emoji)) textures.set(emoji, drawEmoji(emoji));
  return textures.get(emoji) ?? null;
}

export function AllSquareCelebration() {
  const allSquare = useTsepi((s) => s.allSquare);
  const t = useT();

  if (!allSquare) return null;

  const money = emojiTexture("💵");
  const moneyBag = emojiTexture("💰");

  if (!money || !moneyBag) return null;

  const announcement = t("settlement.celebration", { group: allSquare.groupName });
  return (
    <CannonConfetti
      key={allSquare.count}
      autoplay
      autoStartDelay={START_DELAY_MS}
      gravity={1}
      drag={3}
      sprayDuration={600}
      speedVariation={{ min: 0.55, max: 1.2 }}
      fadeOutOnEnd
      flipIntensity={0.2}
      onAnimationStart={() => AccessibilityInfo.announceForAccessibility(announcement)}
    >
      {(["bottom-left", "bottom-right"] as const).map((position) => (
        <CannonConfetti.Origin
          key={position}
          position={position}
          count={PIECES_PER_CANNON}
          spread={Math.PI / 2.5}
        >
          <CannonConfetti.Flake size={90} image={money} />
          <CannonConfetti.Flake size={84} image={moneyBag} />
        </CannonConfetti.Origin>
      ))}
    </CannonConfetti>
  );
}
