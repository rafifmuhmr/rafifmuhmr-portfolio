"use client";

import Image from "next/image";
import { useState } from "react";

const fallbackPhoto = "/images/rafifmuhmr-pp.png";

export function ProfilePhoto({ src, alt = "" }: { src: string | null; alt?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      src={failed || !src ? fallbackPhoto : src}
      alt={alt}
      width={72}
      height={72}
      sizes="(min-width: 640px) 66px, 54px"
      className="size-full rounded-md object-cover"
      onError={!failed && src && src !== fallbackPhoto ? () => setFailed(true) : undefined}
    />
  );
}
