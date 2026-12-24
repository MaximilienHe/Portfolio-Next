import Image from "next/image";
import React from "react";
import styles from "@/components/prose.module.css";

type ImageItem = { src: string; alt?: string; width?: number; height?: number };
type SchemaProps = { centre: string; detail: string; children: React.ReactNode };
type MdxImgProps = React.ImgHTMLAttributes<HTMLImageElement>;
type HeadingProps = React.HTMLAttributes<HTMLHeadingElement>;

function toPositiveNumber(value: string | number | undefined): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return undefined;
}

function MdxImage({ src, alt, className, width, height }: MdxImgProps) {
  const safeSrc = typeof src === "string" ? src : "";
  if (!safeSrc) return null;

  const isExternal = safeSrc.startsWith("http://") || safeSrc.startsWith("https://");
  const isLogo = (className ?? "").split(/\s+/).includes("logo");

  if (isExternal) {
    // Fallback for unknown remote hosts that may not be allowed by next/image config.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={safeSrc} alt={alt ?? ""} className={className} loading="lazy" decoding="async" />;
  }

  if (isLogo) {
    const logoWidth = toPositiveNumber(width) ?? 80;
    const logoHeight = toPositiveNumber(height) ?? 80;
    return (
      <Image
        src={safeSrc}
        alt={alt ?? ""}
        className={className}
        width={logoWidth}
        height={logoHeight}
        quality={70}
        sizes="80px"
        loading="lazy"
        decoding="async"
      />
    );
  }

  const imageWidth = toPositiveNumber(width) ?? 1200;
  const imageHeight = toPositiveNumber(height) ?? 675;

  return (
    <Image
      src={safeSrc}
      alt={alt ?? ""}
      className={className}
      width={imageWidth}
      height={imageHeight}
      quality={70}
      sizes="(max-width: 767px) 100vw, 900px"
      style={{ width: "100%", height: "auto" }}
      loading="lazy"
      decoding="async"
    />
  );
}

function MdxH1({ children, ...props }: HeadingProps) {
  return <h2 {...props}>{children}</h2>;
}

export const mdxComponents = {
  h1: MdxH1,
  img: MdxImage,
  Callout: ({ title, children }: { title?: string; children: React.ReactNode }) => (
    <aside className={styles.encadre}>
      {title ? <strong>{title}</strong> : null}
      {children}
    </aside>
  ),
  CodeBlock: ({ children, language }: { children: React.ReactNode; language?: string }) => (
    <pre>
      <code>
        {language ? `// ${language}\n` : ""}
        {children}
      </code>
    </pre>
  ),
  ImageCarousel: ({ images }: { images: ImageItem[] }) => (
    <div className={styles.bandeau} tabIndex={0} role="group" aria-label="Images du projet">
      {images.map((img) => (
        <figure key={img.src}>
          <Image
            src={img.src}
            alt={img.alt ?? ""}
            width={img.width ?? 640}
            height={img.height ?? 360}
            sizes="320px"
          />
          {img.alt ? <figcaption>{img.alt}</figcaption> : null}
        </figure>
      ))}
    </div>
  ),
  /** Un serveur en haut, ce qu'il alimente en dessous. Le MDX ne laisse passer que du texte. */
  Schema: ({ centre, detail, children }: SchemaProps) => (
    <div className={styles.schema}>
      <div>
        <b>{centre}</b>
        {detail}
      </div>
      {children}
    </div>
  ),
  Branche: ({ nom, detail }: { nom: string; detail: string }) => (
    <div>
      <b>{nom}</b>
      {detail}
    </div>
  ),
};
