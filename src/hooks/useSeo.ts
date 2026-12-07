import { useEffect } from 'react';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string[];
  ogType?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_ORIGIN = 'https://engineeria.app';
const JSONLD_SCRIPT_ID = 'engineeria-route-jsonld';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates document head SEO metadata (title, meta description, robots, canonical, Open Graph,
 * Twitter cards, and Schema.org JSON-LD) per route without altering UI or game state.
 */
export function useSeo(config: SeoConfig): void {
  const keywordsStr = config.keywords?.join(', ') ?? '';
  const jsonLdStr = config.jsonLd ? JSON.stringify(config.jsonLd) : '';

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const origin =
      typeof window !== 'undefined' &&
      window.location?.origin &&
      !window.location.origin.startsWith('http://127.0.0.1') &&
      !window.location.origin.startsWith('http://localhost')
        ? window.location.origin
        : DEFAULT_ORIGIN;

    const normalizedPath = config.canonicalPath.startsWith('/')
      ? config.canonicalPath
      : `/${config.canonicalPath}`;
    const canonicalUrl = `${origin}${normalizedPath}`;
    const robotsValue = config.noindex ? 'noindex, nofollow' : 'index, follow';
    const ogType = config.ogType ?? 'website';

    document.title = config.title;

    upsertMeta('name', 'description', config.description);
    upsertMeta('name', 'robots', robotsValue);
    if (keywordsStr) {
      upsertMeta('name', 'keywords', keywordsStr);
    }

    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', config.title);
    upsertMeta('property', 'og:description', config.description);
    upsertMeta('property', 'og:url', canonicalUrl);

    upsertMeta('name', 'twitter:title', config.title);
    upsertMeta('name', 'twitter:description', config.description);

    const existingJsonLd = document.getElementById(JSONLD_SCRIPT_ID);
    if (jsonLdStr) {
      let script = existingJsonLd as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = JSONLD_SCRIPT_ID;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = jsonLdStr;
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [config.title, config.description, config.canonicalPath, config.ogType, config.noindex, keywordsStr, jsonLdStr]);
}
