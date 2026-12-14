import type { Product } from '../../types/product';
import { isUploadedAssetUrl } from '../../lib/softwareValidation';
import { ProductAppGlyph } from '../products/ProductAppIcon';

const desktop = ['cloud ai', 'cleaner', 'officex', 'photopro', 'beatmaker', 'codelab', 'shield', 'videocut'];
const mobile = ['khmernote', 'paytrack', 'snapcam', 'fitpulse', 'learnkh', 'skycast', 'safevault'];

export function showcaseOrder(product: Product) {
  const name = product.name.toLowerCase();
  const slot = Math.max(desktop.indexOf(name), mobile.indexOf(name));
  return slot < 0 ? 8 : slot;
}

export function ShowcaseArt({ product }: { product: Product }) {
  const uploaded = isUploadedAssetUrl(product.icon);
  return (
    <span className={`showcase-art ${uploaded ? 'custom-art' : ''}`} aria-hidden="true">
      <ProductAppGlyph iconId={product.icon} className="size-full" />
    </span>
  );
}
