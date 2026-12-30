"use client";

import Image from "next/image";
import { useState } from "react";

/** A round photo. With no photo, or one that cannot be opened, it shows the first letter of the name. */
export function Avatar({ name, photo, className = "size-9 text-sm" }: {
  name: string; photo: string | null; className?: string;
}) {
  const [broken, setBroken] = useState<string | null>(null);
  // The name is always written beside the circle, so screen readers skip the circle.
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand font-semibold text-white ${className}`}>
      {photo && photo !== broken
        ? <Image src={photo} alt="" width={96} height={96} unoptimized onError={() => setBroken(photo)} className="size-full object-cover" />
        : ([...name.trim()][0] ?? "?").toUpperCase()}
    </span>
  );
}
