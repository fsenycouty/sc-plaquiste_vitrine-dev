/**
 * Layout racine : métadonnées (Google, aperçus de partage), police et structure HTML communes.
 */
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import type { ReactNode } from 'react';
import BackToTop from './components/BackToTop/BackToTop';
import Footer from './components/Footer/Footer';
import Header from './components/Header/Header';
import { ABOUT_PHOTO_ID } from './components/Sections/AboutSection';
import { cloudinaryShareImageUrl, IS_INDEXABLE, SITE_URL } from './config';
import './globals.css';

// Police téléchargée au build et servie par le site : aucun appel à Google Fonts
// depuis le navigateur des visiteurs (pas de transfert de leur adresse IP à Google).
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-poppins',
});

const DESCRIPTION =
  'Plaquiste à Mourenx : cloisons, doublage, faux plafonds, jointoiement, ratissage et isolation pour particuliers et professionnels dans le Béarn, les Pyrénées-Atlantiques et les Landes. Devis gratuit.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'SC Plaquiste | Plaquiste et isolation dans le Béarn et les Landes',
    template: '%s | SC Plaquiste',
  },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: '/',
    siteName: 'SC Plaquiste',
    title: 'SC Plaquiste — Plaquiste dans le Béarn et les Landes',
    description: DESCRIPTION,
    images: [
      {
        url: cloudinaryShareImageUrl(ABOUT_PHOTO_ID),
        width: 1200,
        height: 630,
        alt: 'Chantier SC Plaquiste : murs et plafonds en plaques de plâtre',
      },
    ],
  },
  twitter: { card: 'summary_large_image' },
  // Préprod et démo : pages exclues des moteurs de recherche.
  robots: IS_INDEXABLE ? undefined : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body>
        <a className="skip-link" href="#main-content">Aller au contenu</a>
        <Header />
        {children}
        <Footer />
        <BackToTop />
      </body>
    </html>
  );
}
