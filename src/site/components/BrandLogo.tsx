import { brand } from "@site/config/brand";

/**
 * Official logo. Both variants are rendered; CSS shows the light one on light
 * backgrounds and the dark-background variant on dark ones (theme, dark header, menu, footer).
 */
export function BrandLogo() {
  return (
    <span className="brand-logo">
      <img className="brand-logo__light" src={brand.logo.full} alt={brand.name} width={brand.logo.width} height={brand.logo.height} />
      <img className="brand-logo__dark" src={brand.logo.fullDark} alt="" aria-hidden="true" width={brand.logo.width} height={brand.logo.height} />
    </span>
  );
}
