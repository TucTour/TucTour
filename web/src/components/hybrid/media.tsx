"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Media } from "@/data/immersive/worlds";
import { focusRing } from "./ui";

/** Full screen photo or looping video behind the text, with a pause control. */
export function Stage({ media }: { media: Media }) {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
    setPaused(!paused);
  };
  return (
    <>
      <Image src={media.src} alt={media.alt} fill sizes="100vw" preload className="aproxima-devagar -z-30 object-cover" />
      {media.video && (
        <>
          <video ref={video} className="absolute inset-0 -z-20 size-full object-cover motion-reduce:hidden" src={media.video} poster={media.src} autoPlay muted loop playsInline />
          <button type="button" onClick={toggle} className={`absolute top-3 right-3 cursor-pointer rounded-full bg-[#0a211c]/70 px-3 py-1 text-sm text-white motion-reduce:hidden ${focusRing}`}>
            {paused ? "▶ Retomar" : "❚❚ Pausar"}
          </button>
        </>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0a211c]/90 via-[#0a211c]/30 to-[#0a211c]/20" />
    </>
  );
}
