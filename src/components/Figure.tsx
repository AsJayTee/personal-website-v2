import Image from "next/image";

/**
 * An image inside a project page, with an optional caption. Use in MDX:
 *   <Figure src="/images/projects/x.jpg" alt="…" width={1600} height={1000} caption="…" />
 * width/height are the image file's own pixel size; it's shown at the column's width.
 */
export default function Figure({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <figure>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 768px) 42rem, 100vw"
        className="h-auto w-full rounded-xl border border-line"
      />
      {caption && <figcaption className="mt-3 text-sm leading-relaxed text-subtle">{caption}</figcaption>}
    </figure>
  );
}
