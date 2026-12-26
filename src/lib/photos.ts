import type { ImageMetadata } from 'astro';
import { appliances } from '../data/load';

/** Square 1400 px photos in src/assets/appliances, one per appliance slug. */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/appliances/*.jpg', { eager: true });

const photos = new Map(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop()!.replace('.jpg', ''), mod.default]),
);
for (const a of appliances) {
  if (Boolean(a.image) !== photos.has(a.slug)) {
    throw new Error(`[photos] ${a.slug}: the photo file and the credit in appliances.json must exist together`);
  }
}

export const photoFor = (slug: string): ImageMetadata | undefined => photos.get(slug);
