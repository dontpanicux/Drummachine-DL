import { useRef, useEffect, useState } from 'react';
import { useDrumSounds } from './useDrumSounds';
import './DrumKit.css';

function DrumPad({ onPlay, label, isActive }) {
  const handlePress = () => {
    onPlay();
  };

  return (
    <button
      type="button"
      className={`drum-pad ${isActive ? 'drum-pad--active' : ''}`}
      onMouseDown={handlePress}
      onTouchStart={(e) => {
        e.preventDefault();
        handlePress();
      }}
      aria-label={label}
    />
  );
}

function InstrumentRow({ title, pads, activePad, onPadActive }) {
  return (
    <div className="instrument-row">
      <p className="instrument-row__label">{title}</p>
      <div className="instrument-row__buttons">
        {pads.map(({ id, label, onPlay }) => (
          <DrumPad
            key={id}
            label={label}
            onPlay={() => {
              onPlay();
              onPadActive(id);
            }}
            isActive={activePad === id}
          />
        ))}
      </div>
    </div>
  );
}

export default function DrumKit() {
  const waveformRef = useRef(null);
  const [activePad, setActivePad] = useState(null);
  const { playKick, playSnare, playTom, playHiHat } = useDrumSounds();

  useEffect(() => {
    if (!activePad) return;
    const t = setTimeout(() => setActivePad(null), 120);
    return () => clearTimeout(t);
  }, [activePad]);

  useEffect(() => {
    const keyMap = {
      a: () => { playKick(); setActivePad('kick'); },
      s: () => { playSnare(); setActivePad('snare'); },
      d: () => { playTom(100); setActivePad('tom1'); },
      f: () => { playTom(65); setActivePad('tom2'); },
      g: () => { playHiHat(false); setActivePad('hat-closed'); },
      h: () => { playHiHat(true); setActivePad('hat-open'); },
    };

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      const handler = keyMap[key];
      if (handler && !e.repeat) {
        e.preventDefault();
        handler();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playKick, playSnare, playTom, playHiHat]);

  useEffect(() => {
    const canvas = waveformRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationId;
    let phase = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(45, 36, 81, 0.3)';
      ctx.beginPath();
      for (let x = 0; x <= width; x += 2) {
        const y = height / 2 + Math.sin((x * 0.02) + phase) * 20 + Math.sin((x * 0.05) + phase * 2) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      phase += 0.05;
      animationId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="drumkit" data-name="Drumkit">
      <div className="waveform-visualizer" data-name="Waveform Visualizer">
        <canvas ref={waveformRef} className="waveform-visualizer__canvas" />
        <div className="waveform-visualizer__shadow" />
      </div>
      <div className="instrument-pads" data-name="Instrument Pads">
        <InstrumentRow
          title="Kick + Snare"
          pads={[
            { id: 'kick', label: 'Kick', onPlay: playKick },
            { id: 'snare', label: 'Snare', onPlay: playSnare },
          ]}
          activePad={activePad}
          onPadActive={setActivePad}
        />
        <InstrumentRow
          title="Toms"
          pads={[
            { id: 'tom1', label: 'Tom 1', onPlay: () => playTom(100) },
            { id: 'tom2', label: 'Tom 2', onPlay: () => playTom(65) },
          ]}
          activePad={activePad}
          onPadActive={setActivePad}
        />
        <InstrumentRow
          title="Hats"
          pads={[
            { id: 'hat-closed', label: 'Hi-hat closed', onPlay: () => playHiHat(false) },
            { id: 'hat-open', label: 'Hi-hat open', onPlay: () => playHiHat(true) },
          ]}
          activePad={activePad}
          onPadActive={setActivePad}
        />
      </div>
    </div>
  );
}
