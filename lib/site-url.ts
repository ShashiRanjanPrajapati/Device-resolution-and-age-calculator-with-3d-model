export function getSiteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    return new URL(
      explicit.startsWith("http") ? explicit : `https://${explicit}`,
    );
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return new URL(`https://${vercelProd}`);
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return new URL(`https://${vercelPreview}`);
  }

  return new URL("http://localhost:3000");
}
