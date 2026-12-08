export const parseVideoUrl = (rawUrl) => {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { type: 'invalid', src: null };
  }

  const trimmed = rawUrl.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      if (id) {
        return {
          type: 'youtube',
          src: `https://www.youtube.com/embed/${id}`,
        };
      }
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.split('/embed/')[1]?.split('/')[0];
        if (id) {
          return {
            type: 'youtube',
            src: `https://www.youtube.com/embed/${id}`,
          };
        }
      }

      if (parsed.pathname === '/watch') {
        const id = parsed.searchParams.get('v');
        if (id) {
          return {
            type: 'youtube',
            src: `https://www.youtube.com/embed/${id}`,
          };
        }
      }

      if (parsed.pathname.startsWith('/shorts/')) {
        const id = parsed.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) {
          return {
            type: 'youtube',
            src: `https://www.youtube.com/embed/${id}`,
          };
        }
      }
    }

    const lowerPath = parsed.pathname.toLowerCase();
    if (lowerPath.endsWith('.mp4') || lowerPath.endsWith('.webm')) {
      return { type: 'video', src: trimmed };
    }

    return { type: 'invalid', src: null };
  } catch {
    return { type: 'invalid', src: null };
  }
};
