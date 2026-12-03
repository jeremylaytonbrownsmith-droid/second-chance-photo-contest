import Image from "next/image";

export function SponsorLogo({
  name,
  logoUrl,
  linkUrl,
  size,
}: {
  name: string;
  logoUrl: string;
  linkUrl: string | null;
  size: number;
}) {
  const image = (
    <div className="relative" style={{ width: size, height: size }}>
      <Image src={logoUrl} alt={name} fill sizes={`${size}px`} className="object-contain" />
    </div>
  );
  return linkUrl ? (
    <a
      href={linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={name}
      className="transition-opacity duration-200 hover:opacity-80"
    >
      {image}
    </a>
  ) : (
    <div title={name}>{image}</div>
  );
}
