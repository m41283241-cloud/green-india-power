type Props = { src: string; className?: string };

/** Renders the company logo. Falls back to a text mark if the image URL fails. */
export function Logo({ src, className = "" }: Props) {
  return (
    <img
      src={src || "/logo.jpeg"}
      alt="GREEN INDIA POWER logo"
      className={`object-contain ${className}`}
      loading="eager"
      decoding="async"
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.src.endsWith("/logo.jpeg")) img.src = "/logo.jpeg";
      }}
    />
  );
}
