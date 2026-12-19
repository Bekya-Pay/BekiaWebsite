import Image from "next/image";

/**
 * Shows a photo uncropped inside its parent box: the sharp photo is `object-contain` over a
 * blurred, scaled copy of itself that fills the bars. The parent must be `relative` with a size
 * (e.g. an `aspect-*` box) and `overflow-hidden`. `className` goes on the sharp photo (hover zoom etc.).
 */
export default function FitImage({
  src,
  alt,
  sizes,
  className = "",
  priority,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <>
      <Image src={src} alt="" aria-hidden fill sizes="64px" className="scale-110 object-cover blur-2xl" />
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-contain ${className}`} />
    </>
  );
}
