import Image from "next/image";
import { tutorialIllustration, type TutorialPicture } from "@/data/tutorials";

export function StepPicture({ picture }: { picture: TutorialPicture }) {
  return (
    <figure className="step-picture">
      <Image
        src={tutorialIllustration(picture.illustration)}
        alt={picture.alt}
        width={460}
        height={320}
        sizes="(max-width: 700px) 85vw, 380px"
      />
      <figcaption>{picture.alt}</figcaption>
    </figure>
  );
}
