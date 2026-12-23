import RootShell, { baseMetadata, baseViewport } from 'components/RootShell';

export const metadata = baseMetadata;
export const viewport = baseViewport;

export default async function Layout({ children, params }) {
  const { lang } = await params;
  return <RootShell lang={lang}>{children}</RootShell>;
}
