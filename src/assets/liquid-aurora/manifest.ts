export type AuroraAsset = {
  id: string
  file: string
  usage: string
  dimensions: string
  format: "PNG"
  alpha: boolean
  themes: string[]
  accessibility: string
}

export const liquidAuroraAssets: AuroraAsset[] = [
  { id: "open-book-source", file: "aurora-open-book.png", usage: "Original night-mode signature object", dimensions: "1672×941", format: "PNG", alpha: false, themes: ["Aurora Violet", "Glacier Ocean", "Emerald Jade", "Amethyst Rose"], accessibility: "Descriptive alt text; decorative only when adjacent copy names the object." },
  { id: "knowledge-network-source", file: "aurora-knowledge-network.png", usage: "Original cinematic knowledge universe", dimensions: "1672×941", format: "PNG", alpha: false, themes: ["Aurora Violet", "Glacier Ocean"], accessibility: "Descriptive alt text; never the sole carrier of academic information." },
  { id: "achievement-source", file: "aurora-achievement.png", usage: "Original achievement object", dimensions: "1254×1254", format: "PNG", alpha: false, themes: ["Aurora Violet", "Amethyst Rose"], accessibility: "Descriptive alt text when meaningful; decorative when paired with a visible achievement label." },
  { id: "open-book-light-alpha", file: "variants/aurora-open-book-light-alpha.png", usage: "Light-mode hero, dashboard accent and compact object", dimensions: "1672×941", format: "PNG", alpha: true, themes: ["Aurora Violet", "Glacier Ocean", "Emerald Jade", "Amethyst Rose"], accessibility: "Transparent artwork with explicit alt text in standalone usage." },
  { id: "open-book-auth-wide", file: "variants/aurora-open-book-auth-wide.png", usage: "Authentication split-layout visual with negative space", dimensions: "1672×941", format: "PNG", alpha: false, themes: ["Aurora Violet"], accessibility: "Decorative background when auth copy is present." },
  { id: "knowledge-network-light", file: "variants/aurora-knowledge-network-light.png", usage: "Light-mode atmospheric panel", dimensions: "1672×941", format: "PNG", alpha: false, themes: ["Aurora Violet", "Glacier Ocean"], accessibility: "Descriptive alt text for standalone art; not a data visualization." },
  { id: "knowledge-atmosphere", file: "variants/aurora-knowledge-atmosphere.png", usage: "Background-only atmospheric layer behind readable content", dimensions: "1672×941", format: "PNG", alpha: false, themes: ["Aurora Violet", "Glacier Ocean", "Emerald Jade", "Amethyst Rose"], accessibility: "Always decorative with empty alt text when used as a background." },
  { id: "achievement-medallion", file: "variants/aurora-achievement-medallion.png", usage: "Compact achievement, streak and milestone badge", dimensions: "1254×1254", format: "PNG", alpha: true, themes: ["Aurora Violet", "Amethyst Rose"], accessibility: "Visible label supplies achievement meaning; image is decorative." },
  { id: "achievement-medallion-cyan", file: "variants/aurora-achievement-medallion-cyan.png", usage: "Ocean/cyan achievement badge variation", dimensions: "1254×1254", format: "PNG", alpha: true, themes: ["Glacier Ocean", "Emerald Jade"], accessibility: "Visible label supplies achievement meaning; image is decorative." },
]

