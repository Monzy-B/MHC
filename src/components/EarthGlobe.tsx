import { useEffect, useRef } from 'react';

const FULL_TURN = 2 * Math.PI;
const degrees = Math.PI / 180;
const DOHA = [25.286, 51.533] as const;
const DESTINATIONS = [[51.5, -0.12], [40.7, -74], [45.4, -75.7], [39.9, 32.85], [48.85, 2.35]];
const ROUTES = DESTINATIONS.map(([latitude, longitude]) => Array.from({ length: 41 }, (_, index) => {
  const fraction = index / 40;
  return {
    latitude: DOHA[0] + (latitude - DOHA[0]) * fraction,
    longitude: DOHA[1] + (longitude - DOHA[1]) * fraction,
    height: Math.sin(fraction * Math.PI) * 0.1,
  };
}));

let texturePromise: Promise<ImageData | null> | undefined;

function loadTexture() {
  texturePromise ??= new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const surface = document.createElement('canvas');
      surface.width = image.naturalWidth;
      surface.height = image.naturalHeight;
      const context = surface.getContext('2d', { willReadFrequently: true });
      if (!context) return resolve(null);
      context.drawImage(image, 0, 0);
      resolve(context.getImageData(0, 0, surface.width, surface.height));
    };
    image.onerror = () => resolve(null);
    image.src = '/assets/mh-earth.webp';
  });
  return texturePromise;
}

function prepareSphere(size: number, textureHeight: number) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = size;
  const context = surface.getContext('2d');
  if (!context) return null;
  const pixels = context.createImageData(size, size);
  const rows = new Uint16Array(size * size);
  const longitudes = new Float32Array(size * size);
  const light = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = (2 * y + 1) / size - 1;
    const latitude = Math.asin(-v);
    const row = Math.floor((0.5 - latitude / Math.PI) * textureHeight);
    for (let x = 0; x < size; x++) {
      const u = (2 * x + 1) / size - 1;
      const radiusSquared = u * u + v * v;
      if (radiusSquared >= 1) continue;
      const z = Math.sqrt(1 - radiusSquared);
      const offset = y * size + x;
      rows[offset] = row;
      longitudes[offset] = Math.atan2(z, u) / FULL_TURN + 1.5;
      light[offset] = 0.37 + 0.71 * Math.max(0, -0.42 * u - 0.48 * v + 0.77 * z);
      pixels.data[offset * 4 + 3] = Math.min(255, (1 - radiusSquared) * size * 160);
    }
  }
  return { surface, context, pixels, rows, longitudes, light };
}

function drawTexture(sphere: NonNullable<ReturnType<typeof prepareSphere>>, texture: ImageData, turn: number) {
  const { surface, context, pixels, rows, longitudes, light } = sphere;
  const textureOffset = turn / FULL_TURN;
  for (let pixel = 0; pixel < light.length; pixel++) {
    const shade = light[pixel];
    if (!shade) continue;
    const longitude = longitudes[pixel] - textureOffset;
    const column = Math.floor((longitude - Math.floor(longitude)) * texture.width);
    const source = (rows[pixel] * texture.width + column) * 4;
    const offset = pixel * 4;
    pixels.data[offset] = texture.data[source] * shade;
    pixels.data[offset + 1] = texture.data[source + 1] * shade;
    pixels.data[offset + 2] = texture.data[source + 2] * (shade * 0.81 + 0.18);
  }
  context.putImageData(pixels, 0, 0);
  return surface;
}

function globePoint(latitude: number, longitude: number, radius: number, turn: number) {
  const lat = latitude * degrees;
  const lon = longitude * degrees + turn;
  return {
    x: Math.cos(lat) * Math.cos(lon) * radius,
    y: -Math.sin(lat) * radius,
    front: Math.sin(lon) > 0,
  };
}

function drawRoutes(ctx: CanvasRenderingContext2D, radius: number, turn: number, pulse: number) {
  for (const route of ROUTES) {
    ctx.beginPath();
    let tracing = false;
    for (const { latitude, longitude, height } of route) {
      const point = globePoint(latitude, longitude, radius * (1 + height), turn);
      if (!point.front) {
        tracing = false;
        continue;
      }
      if (tracing) ctx.lineTo(point.x, point.y);
      else ctx.moveTo(point.x, point.y);
      tracing = true;
    }
    ctx.strokeStyle = 'rgba(255,218,133,.66)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  const marker = globePoint(...DOHA, radius, turn);
  if (!marker.front) return;
  const markerGlow = ctx.createRadialGradient(marker.x, marker.y, 1, marker.x, marker.y, 19);
  markerGlow.addColorStop(0, 'rgba(255,237,167,.92)');
  markerGlow.addColorStop(.28, `rgba(255,194,78,${pulse})`);
  markerGlow.addColorStop(1, 'rgba(255,194,78,0)');
  ctx.fillStyle = markerGlow;
  ctx.beginPath();
  ctx.arc(marker.x, marker.y, 19, 0, FULL_TURN);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(marker.x, marker.y, 3.4, 0, FULL_TURN);
  ctx.fillStyle = '#fff3ca';
  ctx.fill();
}

export default function EarthGlobe({ variant = 'hero' }: { variant?: 'hero' | 'light' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const targetCanvas = canvas;
    const context = ctx;
    const isHero = variant === 'hero';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = typeof IntersectionObserver === 'undefined';
    let texture: ImageData | null = null;
    let sphere: ReturnType<typeof prepareSphere> = null;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let disposed = false;
    let loading = false;
    let displayWidth = 1;

    function paint(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (!last || now - last >= (isHero ? 29 : 48)) {
        if (!reducedMotion.matches && last) elapsed += Math.min(90, now - last);
        last = now;
        const dpr = Math.min(window.devicePixelRatio || 1, isHero ? 2 : 1.25);
        const backingSize = Math.max(1, Math.round(displayWidth * dpr));
        if (targetCanvas.width !== backingSize) targetCanvas.width = targetCanvas.height = backingSize;
        const size = backingSize / dpr;
        const radius = size * .437;
        const turn = (28 * degrees + elapsed * (isHero ? .000071 : .000043)) % FULL_TURN;
        context.setTransform(dpr, 0, 0, dpr, backingSize / 2, backingSize / 2);
        context.clearRect(-size / 2, -size / 2, size, size);

        const glow = context.createRadialGradient(0, 0, radius * .93, 0, 0, radius * 1.13);
        glow.addColorStop(0, '#b28bff00');
        glow.addColorStop(.34, isHero ? '#b28bffb0' : '#9976cf77');
        glow.addColorStop(.58, isHero ? '#8358ff5c' : '#9976cf30');
        glow.addColorStop(1, '#9976cf00');
        context.fillStyle = glow;
        context.beginPath();
        context.arc(0, 0, radius * 1.13, 0, FULL_TURN);
        context.fill();

        if (texture && !sphere) sphere = prepareSphere(isHero ? 384 : 192, texture.height);
        if (texture && sphere) {
          context.drawImage(drawTexture(sphere, texture, turn), -radius, -radius, radius * 2, radius * 2);
        } else {
          const fallback = context.createRadialGradient(-radius * .38, -radius * .42, 2, 0, 0, radius);
          fallback.addColorStop(0, '#6b489f');
          fallback.addColorStop(1, '#25183e');
          context.fillStyle = fallback;
          context.beginPath();
          context.arc(0, 0, radius, 0, FULL_TURN);
          context.fill();
        }
        if (isHero) drawRoutes(context, radius, turn, .57 + Math.sin(elapsed / 550) * .17);
      }
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(paint);
    }

    function sync() {
      window.cancelAnimationFrame(frame);
      last = 0;
      if (!visible || document.hidden) return;
      if (!loading) {
        loading = true;
        void loadTexture().then((data) => {
          if (disposed) return;
          texture = data;
          sync();
        });
      }
      frame = window.requestAnimationFrame(paint);
    }

    const observer = typeof IntersectionObserver === 'undefined' ? undefined : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer?.observe(targetCanvas);
    const resize = new ResizeObserver(([entry]) => {
      displayWidth = entry.contentRect.width;
      sync();
    });
    resize.observe(targetCanvas);
    reducedMotion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      resize.disconnect();
      reducedMotion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [variant]);

  return <canvas ref={canvasRef} width={1} height={1} className="block w-full h-full" aria-hidden="true" />;
}
