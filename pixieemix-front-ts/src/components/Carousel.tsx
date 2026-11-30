import { useEffect, useState, type ReactNode } from 'react';
import { nextIndex } from '../carousel';

export interface Slide {
  id: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  cta: ReactNode;
}

interface Props {
  slides: Slide[];
  intervalMs?: number;
}

/** Carrusel accesible: avance automático, pausa al pasar el mouse, flechas e indicadores. */
export default function Carousel({ slides, intervalMs = 5000 }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion =
    typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (paused || reducedMotion || slides.length < 2) return;
    const timer = setInterval(() => setIndex((i) => nextIndex(i, slides.length, 1)), intervalMs);
    return () => clearInterval(timer);
  }, [paused, reducedMotion, slides.length, intervalMs]);

  const go = (dir: 1 | -1) => setIndex((i) => nextIndex(i, slides.length, dir));

  return (
    <section
      className="pm-carousel"
      aria-roledescription="carrusel"
      aria-label="Novedades de PixieeMix"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`pm-slide${i === index ? ' active' : ''}`}
          role="group"
          aria-roledescription="diapositiva"
          aria-label={`${i + 1} de ${slides.length}`}
          aria-hidden={i !== index}
          inert={i !== index}
        >
          <div>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            {s.cta}
          </div>
          <img src={s.image} alt={s.alt} loading={i === 0 ? 'eager' : 'lazy'} />
        </div>
      ))}

      {slides.length > 1 && (
        <>
          <button type="button" className="pm-ctrl prev" aria-label="Diapositiva anterior" onClick={() => go(-1)}>‹</button>
          <button type="button" className="pm-ctrl next" aria-label="Diapositiva siguiente" onClick={() => go(1)}>›</button>
          <div className="pm-dots">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={i === index ? 'active' : ''}
                aria-label={`Ir a la diapositiva ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
