"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  MAX_WAVELENGTH,
  MIN_WAVELENGTH,
  randomWavelength,
  rgbToCss,
  wavelengthToRGB,
} from "./wavelength";

type RoundResult = {
  actual: number;
  guess: number;
  diff: number;
  points: number;
};

function scoreFor(diff: number): number {
  // 100 points for a perfect guess, 0 at 100nm or more away.
  if (diff >= 100) return 0;
  return Math.round(100 - diff);
}

export default function Home() {
  const [target, setTarget] = useState<number | null>(null);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<RoundResult | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [rounds, setRounds] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTarget(randomWavelength());
  }, []);

  useEffect(() => {
    if (!result) inputRef.current?.focus();
  }, [result, target]);

  const swatchColor = useMemo(
    () => (target == null ? "#000" : rgbToCss(wavelengthToRGB(target))),
    [target]
  );

  const submit = () => {
    if (target == null || result) return;
    const n = Number(guess);
    if (!Number.isFinite(n)) return;
    const diff = Math.abs(n - target);
    const points = scoreFor(diff);
    setResult({ actual: target, guess: n, diff, points });
    setTotalScore((s) => s + points);
    setRounds((r) => r + 1);
  };

  const next = () => {
    setResult(null);
    setGuess("");
    setTarget(randomWavelength());
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submit();
  };

  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <h1 style={styles.title}>Guess the Wavelength</h1>
        <div style={styles.scoreboard}>
          <span>
            Score: <strong>{totalScore}</strong>
          </span>
          <span>
            Rounds: <strong>{rounds}</strong>
          </span>
          {rounds > 0 && (
            <span>
              Avg: <strong>{Math.round(totalScore / rounds)}</strong>
            </span>
          )}
        </div>
      </header>

      <section
        style={{ ...styles.swatch, background: swatchColor }}
        aria-label="Color to identify"
      />

      <section style={styles.panel}>
        {!result ? (
          <>
            <label htmlFor="guess" style={styles.label}>
              Your guess (in nanometers, {MIN_WAVELENGTH}–{MAX_WAVELENGTH})
            </label>
            <div style={styles.inputRow}>
              <input
                id="guess"
                ref={inputRef}
                type="number"
                min={MIN_WAVELENGTH}
                max={MAX_WAVELENGTH}
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="e.g. 550"
                style={styles.input}
              />
              <span style={styles.unit}>nm</span>
              <button
                onClick={submit}
                disabled={guess.trim() === ""}
                style={{
                  ...styles.button,
                  opacity: guess.trim() === "" ? 0.5 : 1,
                }}
              >
                Guess
              </button>
            </div>
            <p style={styles.hint}>
              Hint: violet ≈ 380–450, blue ≈ 450–485, green ≈ 500–565, yellow
              ≈ 565–590, orange ≈ 590–625, red ≈ 625–750.
            </p>
          </>
        ) : (
          <>
            <div style={styles.resultRow}>
              <div>
                <div style={styles.resultLabel}>Your guess</div>
                <div style={styles.resultValue}>{result.guess} nm</div>
              </div>
              <div>
                <div style={styles.resultLabel}>Actual</div>
                <div style={styles.resultValue}>{result.actual} nm</div>
              </div>
              <div>
                <div style={styles.resultLabel}>Off by</div>
                <div style={styles.resultValue}>{result.diff} nm</div>
              </div>
              <div>
                <div style={styles.resultLabel}>Points</div>
                <div style={{ ...styles.resultValue, color: "#8ef58e" }}>
                  +{result.points}
                </div>
              </div>
            </div>
            <button onClick={next} style={{ ...styles.button, marginTop: 16 }}>
              Next color →
            </button>
          </>
        )}
      </section>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "32px 20px",
    gap: 24,
    maxWidth: 720,
    margin: "0 auto",
  },
  header: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 600,
    letterSpacing: -0.5,
  },
  scoreboard: {
    display: "flex",
    gap: 16,
    fontSize: 14,
    color: "#666",
  },
  swatch: {
    width: "100%",
    aspectRatio: "16 / 9",
    borderRadius: 16,
    boxShadow: "0 8px 30px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(0,0,0,0.08)",
    transition: "background 300ms ease",
  },
  panel: {
    width: "100%",
    background: "#ffffff",
    border: "1px solid #e5e5e5",
    borderRadius: 12,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
  },
  label: {
    fontSize: 14,
    color: "#444",
  },
  inputRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    background: "#fff",
    border: "1px solid #d4d4d4",
    borderRadius: 8,
    padding: "12px 14px",
    color: "#111",
    fontSize: 16,
    outline: "none",
  },
  unit: {
    color: "#666",
    fontSize: 14,
  },
  button: {
    background: "#111",
    color: "#fafafa",
    border: "none",
    borderRadius: 8,
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 600,
  },
  hint: {
    fontSize: 12,
    color: "#777",
    lineHeight: 1.6,
  },
  resultRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 12,
  },
  resultLabel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  resultValue: {
    fontSize: 20,
    fontWeight: 600,
  },
};
