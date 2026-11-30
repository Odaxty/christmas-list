import { useEffect, useMemo, useState } from "react";
import { gifts } from "./gifts.js";
import Tree from "./Tree.jsx";

function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 3 + Math.random() * 6,
        duration: 8 + Math.random() * 12,
        delay: -Math.random() * 20,
        drift: (Math.random() - 0.5) * 80,
      })),
    []
  );
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            "--drift": `${f.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

function Modal({ gift, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="modal"
        style={{ "--accent": gift.color }}
        role="dialog"
        aria-modal="true"
        aria-label={gift.title}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close" onClick={onClose} aria-label="Fermer">
          ×
        </button>
        <div className="modal-emoji">{gift.emoji}</div>
        <h2>{gift.title}</h2>
        <p className="modal-sub">{gift.subtitle}</p>
        {gift.image && (
          <div className="modal-img-wrap">
            <img className="modal-img" src={gift.image} alt={gift.imageAlt || gift.title} />
          </div>
        )}
        {gift.deadline && <p className="deadline">{gift.deadline}</p>}
        {gift.details && (
          <dl className="details">
            {gift.details.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {gift.link && (
          <a className="btn" href={gift.link} target="_blank" rel="noopener noreferrer">
            {gift.linkLabel || "Voir le produit"} ↗
          </a>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const [hintClosed, setHintClosed] = useState(false);

  const open = (g) => {
    setSelected(g);
    setSeen((s) => new Set(s).add(g.id));
  };

  return (
    <div className="page">
      <Snow />
      <header>
        <h1>La Liste de Noël numérique de Théo</h1>
        {!hintClosed && seen.size === 0 && (
          <p className="hint">
            <span>👆 Clique sur les petits papiers accrochés au sapin pour découvrir mes idées de cadeaux</span>
            <button className="hint-close" onClick={() => setHintClosed(true)} aria-label="Fermer le message">
              ×
            </button>
          </p>
        )}
        <p className="lead">Je vous laisse gérer avec maman pour savoir qui prend quoi 😉</p>
      </header>

      <main>
        <div className="tree">
          <Tree />
          {gifts.map((g, i) => (
            <button
              key={g.id}
              className={`note ${seen.has(g.id) ? "seen" : ""}`}
              data-label={g.title}
              style={{
                left: `${g.pos.x}%`,
                top: `${g.pos.y}%`,
                "--accent": g.color,
                "--rot": `${i % 2 ? 6 : -6}deg`,
                animationDelay: `${i * 0.4}s`,
              }}
              onClick={() => open(g)}
              aria-label={`Idée cadeau : ${g.title}`}
            >
              <span className="pin" />
              <span className="note-emoji">{g.emoji}</span>
            </button>
          ))}
        </div>
      </main>

      {selected && <Modal gift={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
