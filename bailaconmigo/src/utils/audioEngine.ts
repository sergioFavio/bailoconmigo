const AUDIO_EXTENSIONS = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'];

const bundledTracks = import.meta.glob('../musicas/*.{mp3,wav,ogg,m4a,aac,flac}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const bundledTrackByStyle = Object.fromEntries(
  Object.entries(bundledTracks).map(([path, url]) => {
    const fileName = path.split('/').pop() ?? '';
    const style = fileName.replace(/\.[^.]+$/, '').toLowerCase();
    return [style, url];
  }),
);

function buildMusicCandidates(style: string) {
  return AUDIO_EXTENSIONS.map((extension) => `/MUSICAS/${style}.${extension}`);
}

async function findExistingTrack(style: string) {
  const normalizedStyle = style.toLowerCase();
  const bundledTrack = bundledTrackByStyle[normalizedStyle];
  if (bundledTrack) return bundledTrack;

  const candidates = buildMusicCandidates(style);

  for (const url of candidates) {
    try {
      const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      const contentType = response.headers.get('content-type') ?? '';
      if (response.ok && !contentType.includes('text/html')) return url;
    } catch {
      // Try the next supported extension.
    }
  }

  throw new Error(
    `No se encontro musica para "${style}". Coloca el archivo en public/MUSICAS/${style}.mp3, .wav, .ogg, .m4a, .aac o .flac.`,
  );
}

export class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private style: string | null = null;

  isReady(style: string) {
    return Boolean(this.audio && this.style === style);
  }

  async init(style: string) {
    if (this.audio && this.style === style) {
      return;
    }

    this.destroy();

    const src = await findExistingTrack(style);
    this.style = style;
    this.audio = new Audio(src);
    this.audio.loop = true;
    this.audio.preload = 'auto';
  }

  async start(reset = true) {
    if (!this.audio) return;

    if (reset) {
      this.audio.currentTime = 0;
    }

    await this.audio.play();
  }

  stop() {
    this.audio?.pause();
  }

  destroy() {
    if (!this.audio) return;

    this.audio.pause();
    this.audio.src = '';
    this.audio.load();
    this.audio = null;
    this.style = null;
  }
}
