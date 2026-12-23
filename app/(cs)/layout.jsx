import RootShell, { baseMetadata, baseViewport } from 'components/RootShell';

export const metadata = baseMetadata;
export const viewport = baseViewport;

export default function Layout({ children }) {
  return <RootShell lang="cs">{children}</RootShell>;
}
