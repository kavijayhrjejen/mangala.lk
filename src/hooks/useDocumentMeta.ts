import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description?: string;
  image?: string;
}

function setMetaTag(attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Dynamically updates document title, Open Graph, and Twitter Card tags per route.
 * Never passes real names—only anonymous MLK Profile IDs and public metadata.
 */
export function useDocumentMeta({ title, description, image }: DocumentMetaOptions) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMetaTag('property', 'og:title', title);
      setMetaTag('name', 'twitter:title', title);
    }
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }
    if (image) {
      setMetaTag('property', 'og:image', image);
      setMetaTag('name', 'twitter:image', image);
    }
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    setMetaTag('property', 'og:url', canonicalUrl);
  }, [title, description, image]);
}
