"use client";

import Image from "next/image";
import { useState } from "react";

const fallbackPhoto = "/images/rafifmuhmr-pp.png";

export function ProfilePhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      src={failed ? fallbackPhoto : src}
      alt=""
      width={72}
      height={72}
      sizes="(min-width: 640px) 66px, 54px"
      className="size-full rounded-md object-cover"
      onError={!failed && src !== fallbackPhoto ? () => setFailed(true) : undefined}
    />
  );
}
