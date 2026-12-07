"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { TutorialPictures } from "@/components/tutorial-pictures";
import { tutorialFile, tutorialIllustration, type Tutorial } from "@/data/tutorials";

export function TutorialVideo({ tutorial, title, compact = false, pictures = compact }: { tutorial: Tutorial; title: string; compact?: boolean; pictures?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const { id, illustration, durationSeconds } = tutorial;
  if (durationSeconds === null) return <TutorialPictures chapters={tutorial.chapters} open />;

  const duration = `${Math.floor(durationSeconds / 60)}:${String(durationSeconds % 60).padStart(2, "0")}`;
  const poster = tutorialIllustration(illustration);
  const video = tutorialFile(id, "mp4");

  return <><figure className={`tutorial-video${compact ? " compact-tutorial" : ""}`}>
    <div className="tutorial-screen">
      {playing ? <video autoPlay controls playsInline preload="metadata" aria-label={`${title}视频教程`} poster={poster} onError={() => setFailed(true)}>
        <source src={video} type="video/mp4" onError={() => setFailed(true)} />
        <track kind="captions" src={tutorialFile(id, "vtt")} srcLang="zh-CN" label="简体中文字幕" />
        <a href={video}>打开视频文件</a>
      </video> : <button type="button" className="tutorial-play" aria-label={`播放视频教程：${title}`} onClick={() => setPlaying(true)}>
        <Image src={poster} alt="" fill sizes={compact ? "(max-width: 700px) 90vw, 335px" : "(max-width: 700px) 90vw, 630px"} />
        <span className="tutorial-play-icon"><Icon name="play" size={compact ? 20 : 25} /></span>
        <span className="tutorial-duration">{duration}</span>
      </button>}
    </div>
    {failed ? <figcaption className="video-status" role="alert">播放遇到问题。<a className="text-link" href={video}>直接打开视频文件</a></figcaption> :
      <figcaption className="video-status"><Icon name="play" size={14} />{compact ? "图解教程 · 中文字幕" : "图解教程 · 中文配音与字幕"}<span>{playing ? duration : ""}</span></figcaption>}
  </figure>{(pictures || failed) && <TutorialPictures chapters={tutorial.chapters} open={failed || undefined} />}</>;
}
