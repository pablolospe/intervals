import { describe, expect, it } from "vitest";
import {
  buildCadence,
  buildScale,
  buildTriadMidi,
  degreeChordName,
  diagnoseScaleAttempt,
  formatTriadNotes,
  voiceLeadDegree,
} from "./index";

describe("theory/chords", () => {
  it("builds root-position triad MIDI pitches for all 4 qualities", () => {
    expect(buildTriadMidi(60, "major")).toEqual([60, 64, 67]);
    expect(buildTriadMidi(60, "minor")).toEqual([60, 63, 67]);
    expect(buildTriadMidi(60, "diminished")).toEqual([60, 63, 66]);
    expect(buildTriadMidi(60, "augmented")).toEqual([60, 64, 68]);
  });

  it("spells triads diatonically (no enharmonic collisions)", () => {
    const C = { letter: 0 as const, accidental: 0 };
    expect(formatTriadNotes(C, "major")).toEqual(["Do", "Mi", "Sol"]);
    expect(formatTriadNotes(C, "minor")).toEqual(["Do", "Mi♭", "Sol"]);
    expect(formatTriadNotes(C, "diminished")).toEqual(["Do", "Mi♭", "Sol♭"]);
    expect(formatTriadNotes(C, "augmented")).toEqual(["Do", "Mi", "Sol♯"]);
  });
});

describe("theory/scales", () => {
  it("spells D major using each letter once (Fa♯ and Do♯, never Sol♭/Re♭)", () => {
    const D = { letter: 1 as const, accidental: 0 };
    const scale = buildScale(D, 62, "major");
    expect(scale.notes.map((n) => n.name)).toEqual(["Re", "Mi", "Fa♯", "Sol", "La", "Si", "Do♯", "Re"]);
    expect(scale.notes.map((n) => n.midi)).toEqual([62, 64, 66, 67, 69, 71, 73, 74]);
  });

  it("spells F major with Si♭ instead of La♯", () => {
    const F = { letter: 3 as const, accidental: 0 };
    const scale = buildScale(F, 65, "major");
    expect(scale.notes.map((n) => n.name)).toEqual(["Fa", "Sol", "La", "Si♭", "Do", "Re", "Mi", "Fa"]);
  });

  it("spells A harmonic minor with Sol♯ and T+S step", () => {
    const A = { letter: 5 as const, accidental: 0 };
    const scale = buildScale(A, 57, "harmonic_minor");
    expect(scale.notes.map((n) => n.name)).toEqual(["La", "Si", "Do", "Re", "Mi", "Fa", "Sol♯", "La"]);
    expect(scale.def.stepLabels[5]).toBe("T+S");
  });

  it("diagnoses exact broken step in a scale attempt", () => {
    const D = { letter: 1 as const, accidental: 0 };
    const scale = buildScale(D, 62, "major");
    // User plays F natural (65) instead of F# (66)
    const attempt = [62, 64, 65, 67, 69, 71, 73, 74];
    const diag = diagnoseScaleAttempt(scale, attempt);
    expect(diag.allCorrect).toBe(false);
    expect(diag.noteCorrect[2]).toBe(false);
    expect(diag.steps[1].ok).toBe(false);
    expect(diag.steps[1].expectedLabel).toBe("T");
    expect(diag.steps[1].actualLabel).toBe("S");
    expect(diag.steps[1].expectedNoteName).toBe("Fa♯");
  });
});

describe("theory/degrees", () => {
  it("voices I, IV, V smoothly with root in bass", () => {
    const I = voiceLeadDegree(60, "I");
    const IV = voiceLeadDegree(60, "IV");
    const V = voiceLeadDegree(60, "V");
    expect(I.bass).toBe(48); // C3
    expect(IV.bass).toBe(53); // F3
    expect(V.bass).toBe(55); // G3
    // Common tones kept close in upper voices
    expect(I.upper[2]).toBe(IV.upper[2]); // C5 held between I and IV
    expect(I.upper[1]).toBe(V.upper[1]); // G4 held between I and V
  });

  it("builds a 4-chord cadence I-IV-V-I", () => {
    const cad = buildCadence(60);
    expect(cad).toHaveLength(4);
    expect(cad[0].midis[0]).toBe(48);
    expect(cad[3].midis[0]).toBe(48);
  });

  it("names I, IV, V chords in any major key", () => {
    const G = { letter: 4 as const, accidental: 0 };
    expect(degreeChordName(G, "I")).toBe("Sol");
    expect(degreeChordName(G, "IV")).toBe("Do");
    expect(degreeChordName(G, "V")).toBe("Re");
  });
});
