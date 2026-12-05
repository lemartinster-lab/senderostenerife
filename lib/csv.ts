/**
 * Parser CSV mínimo (RFC 4180): comillas dobles, comillas escapadas ("")
 * y saltos de línea dentro de campos entrecomillados. Quita el BOM inicial.
 */
export function parseCsv(texto: string): string[][] {
  const src = texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = "";
  let enComillas = false;

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (enComillas) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          enComillas = false;
        }
      } else {
        campo += c;
      }
      continue;
    }
    if (c === '"') {
      enComillas = true;
    } else if (c === ",") {
      fila.push(campo);
      campo = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      fila.push(campo);
      campo = "";
      if (fila.some((v) => v !== "")) filas.push(fila);
      fila = [];
    } else {
      campo += c;
    }
  }
  fila.push(campo);
  if (fila.some((v) => v !== "")) filas.push(fila);
  return filas;
}

/** Convierte las filas en objetos usando la primera fila como cabecera. */
export function csvAObjetos(texto: string): Record<string, string>[] {
  const [cabecera, ...resto] = parseCsv(texto);
  if (!cabecera) return [];
  return resto.map((fila) =>
    Object.fromEntries(cabecera.map((col, i) => [col.trim(), (fila[i] ?? "").trim()])),
  );
}
