// Ordlistan för Rita-gissa läses från specen, så att den bara finns på ett ställe.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const spec = fileURLToPath(new URL('../docs/specs/minispel/RITA_GISSA_ORD.md', import.meta.url));

// Orden är numrerade rader under rubrikerna "Vardagsord (200)" och "Julord (100)".
export function ritaGissaOrd(markdown = readFileSync(spec, 'utf8')) {
  const sektioner = markdown.split(/^## /m).slice(1);
  const lista = (rubrik) => {
    const avsnitt = sektioner.find((s) => s.startsWith(rubrik)) ?? '';
    return [...avsnitt.matchAll(/^\d+\. (.+)$/gm)].map((m) => m[1].trim());
  };
  return { vardagsord: lista('Vardagsord'), julord: lista('Julord') };
}

// Ett klipp per ord, med samma nissröst som i övriga minispel. Klipp-id: rita-vardag-N och rita-jul-N.
export function ritaGissaKlipp(markdown) {
  const { vardagsord, julord } = ritaGissaOrd(markdown);
  return [
    ...vardagsord.map((text, i) => ({ id: `rita-vardag-${i + 1}`, text })),
    ...julord.map((text, i) => ({ id: `rita-jul-${i + 1}`, text }))
  ];
}
