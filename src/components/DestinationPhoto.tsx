import type { DestinationPhoto as Photo } from '@/data/destination-guides';

export default function DestinationPhoto({ photo, priority = false }: { photo: Photo; priority?: boolean }) {
  return (
    <figure className="mh-editorial-photo">
      <img
        src={photo.src}
        alt={photo.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        style={{ objectPosition: photo.position }}
      />
      <figcaption>
        <span>{photo.location}</span>
        <a href="/assets/destinations/photo-credits.txt" target="_blank" rel="noopener noreferrer">Photo credits</a>
      </figcaption>
    </figure>
  );
}
