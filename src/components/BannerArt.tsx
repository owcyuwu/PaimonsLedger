import React, { useEffect, useMemo, useState } from 'react';
import { resolveWikiImageDynamic, repoBannerArtUrl } from '../services/bannerService.ts';
import { VERIFIED_WIKI_URLS } from '../data/bannerData.ts';

export type BannerArtKind = 'splash' | 'icon' | 'weapon';

/** File name used for art hosted in public/banners, e.g. "Torrents of Spring" -> torrents_of_spring_icon.png */
export function bannerArtFileName(name: string, kind: BannerArtKind): string {
  const slug = name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `${slug}_${kind === 'splash' ? 'splash' : 'icon'}.png`;
}

/**
 * Picks the best available image for a banner character or weapon, trying in order:
 * 1. the URL given in banners.json, or art bundled with the app under its usual name
 * 2. public/banners/<name>_splash.png or <name>_icon.png bundled with the app
 * 3. the same file in the GitHub repo (art added after this build was released)
 * 4. a verified Genshin wiki URL
 * 5. a wiki lookup by name
 * Returns null once every source has failed, so callers can show a placeholder.
 */
export function useBannerArt(name: string, kind: BannerArtKind, given?: string) {
  const sources = useMemo(() => {
    const wikiKey = `${kind}:${name.toLowerCase()}`;
    const file = bannerArtFileName(name, kind);
    const list = [given, `banners/${file}`, repoBannerArtUrl(file), VERIFIED_WIKI_URLS[wikiKey]];
    return list.filter((s, i): s is string => !!s && list.indexOf(s) === i);
  }, [name, kind, given]);

  const [index, setIndex] = useState(0);
  const [lookedUp, setLookedUp] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setIndex(0);
    setLookedUp(null);
    setFailed(false);
  }, [sources]);

  // All known sources failed (or there were none): ask the wiki once
  useEffect(() => {
    if (index < sources.length || lookedUp || failed) return;
    let cancelled = false;
    resolveWikiImageDynamic(name, kind).then((url) => {
      if (cancelled) return;
      if (url && !sources.includes(url)) setLookedUp(url);
      else setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [index, sources, lookedUp, failed, name, kind]);

  const src = failed ? null : index < sources.length ? sources[index] : lookedUp;
  const onError = () => {
    if (index < sources.length) setIndex(index + 1);
    else setFailed(true);
  };
  return { src, onError };
}

interface BannerArtImgProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  name: string;
  kind: BannerArtKind;
  given?: string;
  /** Rendered when no image could be loaded */
  placeholder?: React.ReactNode;
}

export const BannerArtImg: React.FC<BannerArtImgProps> = ({ name, kind, given, placeholder = null, ...img }) => {
  const { src, onError } = useBannerArt(name, kind, given);
  if (!src) return <>{placeholder}</>;
  return <img {...img} key={src} src={src} alt={img.alt ?? name} referrerPolicy="no-referrer" onError={onError} />;
};
