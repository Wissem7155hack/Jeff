"use client";

import { useEffect, useState } from "react";

interface TypeWriterProps {
  phrases: string[];
  className?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
}

export function TypeWriter({
  phrases,
  className = "",
  typingSpeed = 75,
  deletingSpeed = 40,
  pauseDuration = 2800,
}: TypeWriterProps) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(phrases[0] ?? "");
  const [deleting, setDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const premium = className
    .split(" ")
    .includes("tw-plain");

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => setReducedMotion(media.matches);

    update();

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (
      !premium ||
      phrases.length < 2 ||
      reducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % phrases.length);
    }, 3400);

    return () => window.clearInterval(timer);
  }, [premium, phrases.length, reducedMotion]);

  useEffect(() => {
    if (
      premium ||
      !phrases.length ||
      reducedMotion
    ) {
      return;
    }

    const current = phrases[index] ?? "";

    let delay = deleting ? deletingSpeed : typingSpeed;

    if (!deleting && text === current) {
      delay = pauseDuration;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && text === current) {
        setDeleting(true);
        return;
      }

      if (deleting && !text.length) {
        setDeleting(false);
        setIndex((value) => (value + 1) % phrases.length);
        return;
      }

      setText(
        deleting
          ? current.slice(0, text.length - 1)
          : current.slice(0, text.length + 1)
      );
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    text,
    deleting,
    index,
    phrases,
    premium,
    reducedMotion,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
  ]);

  if (!phrases.length) return null;

  if (premium) {
    return (
      <span
        className={`typewriter nx-phrase-rotator ${className}`}
      >
        <span className="nx-sr-only">
          {phrases[0]}
        </span>

        <span
          className="nx-phrase-stack"
          aria-hidden="true"
        >
          {phrases.map((phrase, phraseIndex) => (
            <span
              key={`${phrase}-${phraseIndex}`}
              className={`nx-phrase ${phraseIndex === (reducedMotion ? 0 : index)
                  ? "is-active"
                  : ""
                }`}
            >
              <span>{phrase}</span>
            </span>
          ))}
        </span>
      </span>
    );
  }

  return (
    <span className={`typewriter ${className}`}>
      <span className="tw-text">
        {reducedMotion ? phrases[0] : text}
      </span>

      {!reducedMotion && (
        <span className="tw-caret" aria-hidden="true" />
      )}
    </span>
  );
}