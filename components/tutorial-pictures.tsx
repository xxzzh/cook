"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { tutorialIllustration, type TutorialPicture } from "@/data/tutorials";

export function StepPicture({ picture }: { picture: TutorialPicture }) {
  const [open, setOpen] = useState(false);
  const src = tutorialIllustration(picture.illustration);

  return (
    <>
      <figure className="step-picture">
        <button
          type="button"
          className="zoomable-img-btn"
          aria-label={`点击放大查看：${picture.alt}`}
          onClick={() => setOpen(true)}
        >
          <Image
            src={src}
            alt={picture.alt}
            width={460}
            height={320}
            sizes="(max-width: 700px) 85vw, 380px"
          />
          <span className="zoom-badge">
            <Icon name="search" size={11} /> 放大
          </span>
        </button>
        <figcaption>{picture.alt}</figcaption>
      </figure>
      {open && <ImageLightbox src={src} alt={picture.alt} caption={picture.alt} onClose={() => setOpen(false)} />}
    </>
  );
}
