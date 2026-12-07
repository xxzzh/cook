import Image from "next/image";
import { Icon } from "@/components/icon";
import { tutorialIllustration, type Tutorial, type TutorialPicture } from "@/data/tutorials";

export function StepPicture({ picture }: { picture: TutorialPicture }) {
  return <figure className="step-picture">
    <Image src={tutorialIllustration(picture.illustration)} alt={picture.alt} width={460} height={460} sizes="(max-width: 700px) 85vw, 380px" />
    <figcaption>{picture.alt}</figcaption>
  </figure>;
}

export function TutorialPictures({ chapters, open }: { chapters: Tutorial["chapters"]; open?: boolean }) {
  return <details className="tutorial-pictures" open={open}>
    <summary><Icon name="layers" size={17} />按步骤看图<Icon name="chevron" size={16} /></summary>
    <ol>{chapters.map(({ label, text, picture }, index) => <li key={index}>
      <h3>{label}</h3><StepPicture picture={picture} /><p>{text}</p>
    </li>)}</ol>
  </details>;
}
