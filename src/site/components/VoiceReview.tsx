import { Fragment, useEffect, useRef, useState } from "react";
import { voiceReview as v } from "@site/content/voice-review";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** A client's voice message with its text: while it plays, the sentence being said stands out. */
export function VoiceReview() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      setTime(Math.round((audio.current?.currentTime ?? 0) * 10) / 10);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) el.pause();
    else el.play().catch((e: DOMException) => e.name !== "AbortError" && setFailed(true));
  };
  const seek = (s: number) => {
    if (audio.current) audio.current.currentTime = s;
    setTime(s);
  };

  const started = playing || time > 0;
  const current = started ? v.phrases.filter((p) => p.at <= time + 0.05).length - 1 : -1;
  return (
    <figure className="voice" data-reveal>
      <figcaption className="voice__who">
        <a className="voice__logo" href={v.url} target="_blank" rel="noopener noreferrer" aria-label={`${v.company} : ouvrir ${v.domain}`}>
          <img className="voice__light" src={v.logo.light} width={v.logo.width} height={v.logo.height} alt="" loading="lazy" />
          <img className="voice__dark" src={v.logo.dark} width={v.logo.width} height={v.logo.height} alt="" loading="lazy" />
        </a>
        <p>
          <b>
            {v.name}, {v.company}
          </b>
          <span>{v.activity}</span>
        </p>
        <div className="voice__player">
          <button type="button" onClick={toggle} aria-label={playing ? "Mettre le message en pause" : `Écouter le message vocal de ${v.name}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 4.8v14.4L19.5 12z"} />
            </svg>
          </button>
          <span className="voice__wave">
            <span aria-hidden="true">
              {v.bars.map((h, i) => (
                <i key={i} style={{ height: `${Math.round(h * 100)}%` }} data-on={started && (i + 0.5) / v.bars.length <= time / v.seconds ? "" : undefined} />
              ))}
            </span>
            <input type="range" min={0} max={v.seconds} step={0.1} value={Math.min(time, v.seconds)} onChange={(e) => seek(Number(e.target.value))} aria-label="Position dans le message" aria-valuetext={`${Math.round(time)} secondes sur ${Math.round(v.seconds)}`} />
          </span>
          <time>{clock(started ? time : v.seconds)}</time>
        </div>
        {failed && (
          <p className="voice__error" role="status">
            Le message ne se lit pas pour le moment. Vous pouvez lire son texte.
          </p>
        )}
        <audio
          ref={audio}
          src={v.audio}
          preload="none"
          onPlay={() => {
            setPlaying(true);
            setFailed(false);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            seek(0);
          }}
        />
      </figcaption>
      <div className="voice__said">
        <blockquote data-playing={started ? "" : undefined}>
          <p>
            «&nbsp;
            {v.phrases.map((p, i) => (
              <Fragment key={p.at}>
                <span data-on={i === current ? "" : undefined}>
                  {p.text}
                  {p.mark && <span className="mark">{p.mark}</span>}
                </span>
                {i < v.phrases.length - 1 && " "}
              </Fragment>
            ))}
            &nbsp;»
          </p>
        </blockquote>
        <p className="voice__note">Extrait d’un message vocal reçu sur WhatsApp, traduit de la darija.</p>
      </div>
    </figure>
  );
}
