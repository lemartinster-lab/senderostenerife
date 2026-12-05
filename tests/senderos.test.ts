import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { parseCsv } from "../lib/csv";
import { dividirLista, estimarTiempoMin, normalizarId, transformarCsv, zonaDe } from "../lib/transformar";
import { FILTROS_INICIALES, SENDEROS, filtrar, formatearTiempo, permisoDe } from "../lib/senderos";
import { PERMISOS } from "../data/permisos";

describe("parseCsv", () => {
  it("quita el BOM y respeta comillas, comas y saltos de línea dentro de campos", () => {
    const filas = parseCsv('﻿a,b\n"x, y","línea 1\nlínea 2"\n"con ""comillas""",z\n');
    expect(filas).toEqual([
      ["a", "b"],
      ["x, y", "línea 1\nlínea 2"],
      ['con "comillas"', "z"],
    ]);
  });
});

describe("transformación", () => {
  it("une nombres de espacios naturales que contienen '|' seguido de espacio", () => {
    expect(dividirLista("Paisaje Protegido Campeches| Tigaiga y Ruiz|Parque Nacional El Teide")).toEqual([
      "Paisaje Protegido Campeches, Tigaiga y Ruiz",
      "Parque Nacional El Teide",
    ]);
    expect(dividirLista("")).toEqual([]);
  });

  it("normaliza identificadores", () => {
    expect(normalizarId("PR-TF 06.2")).toBe("pr-tf-06-2");
    expect(normalizarId("Barranco de Masca")).toBe("barranco-de-masca");
  });

  it("asigna zona por espacio natural", () => {
    expect(zonaDe(["Parque Rural Anaga"])).toBe("Anaga");
    expect(zonaDe(["Parque Nacional El Teide", "Parque Natural Corona Forestal"])).toBe("Teide");
    expect(zonaDe([])).toBe("Otras");
  });

  it("estima el tiempo de forma razonable", () => {
    expect(estimarTiempoMin(4, 0, 0)).toBe(60);
    expect(estimarTiempoMin(0, 400, 800)).toBe(120);
  });

  it("procesa el CSV real: 184 senderos a pie, sin otras clases y con ids únicos", () => {
    const senderos = transformarCsv(readFileSync("raw/itinerarios.csv", "utf-8"));
    expect(senderos).toHaveLength(184);
    expect(new Set(senderos.map((s) => s.id)).size).toBe(184);
    const pr11 = senderos.find((s) => s.id === "pr-tf-11");
    expect(pr11?.distanciaKm).toBeCloseTo(11.58, 2);
    expect(pr11?.zona).toBe("Anaga");
    // Los campos multilínea quedan en una sola línea
    expect(senderos.every((s) => !s.inicio.includes("\n"))).toBe(true);
  });
});

describe("datos generados y permisos", () => {
  it("cada permiso apunta a un sendero existente", () => {
    const ids = new Set(SENDEROS.map((s) => s.id));
    for (const id of Object.keys(PERMISOS)) expect(ids.has(id), id).toBe(true);
  });

  it("filtra por zona, distancia y permiso", () => {
    const anaga = filtrar(SENDEROS, { ...FILTROS_INICIALES, zona: "Anaga" });
    expect(anaga.length).toBeGreaterThan(0);
    expect(anaga.every((s) => s.zona === "Anaga")).toBe(true);

    const cortos = filtrar(SENDEROS, { ...FILTROS_INICIALES, maxKm: 3 });
    expect(cortos.every((s) => s.distanciaKm <= 3)).toBe(true);

    const conPermiso = filtrar(SENDEROS, { ...FILTROS_INICIALES, permiso: "con-permiso" });
    expect(conPermiso).toHaveLength(Object.keys(PERMISOS).length);
    expect(filtrar(SENDEROS, { ...FILTROS_INICIALES, permiso: "libres" }).some((s) => permisoDe(s.id))).toBe(false);
  });

  it("busca sin distinguir acentos ni mayúsculas", () => {
    const r = filtrar(SENDEROS, { ...FILTROS_INICIALES, texto: "guimar" });
    expect(r.length).toBeGreaterThan(0);
  });

  it("formatea tiempos", () => {
    expect(formatearTiempo(45)).toBe("45 min");
    expect(formatearTiempo(120)).toBe("2 h");
    expect(formatearTiempo(135)).toBe("2 h 15 min");
  });
});
