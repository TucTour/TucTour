"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Media } from "@/data/immersive/worlds";
import { focusRing } from "./ui";
import { Pause, Play } from "lucide-react";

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
          <button type="button" onClick={toggle} className={`absolute top-3 right-3 cursor-pointer rounded-full bg-mata-fundo/70 px-3 py-1 text-sm text-white motion-reduce:hidden ${focusRing}`}>
            {paused ? <Play className="size-3.5" fill="currentColor" aria-hidden /> : <Pause className="size-3.5" fill="currentColor" aria-hidden />}{paused ? "Retomar" : "Pausar"}
          </button>
        </>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-mata-fundo/90 via-mata-fundo/30 to-mata-fundo/20" />
    </>
  );
}
