/** Environment registry: id → lazily loaded builder, HUD title, biological scale and scale bar. */
export const ENVIRONMENTS = {
  dna: { module: './dna.js', fn: 'buildDNAScene', title: 'DNA: a double helix of two strands (molecular model)', scale: 'molecule', scaleBar: '1 nm', scaleUnits: 1 },
  meiosis: { module: './meiosis.js', fn: 'buildMeiosis', title: 'Meiosis: one diploid cell → four genetically different haploid gametes', scale: 'cell', scaleBar: 'not to scale (cell about 15 µm)', scaleUnits: 0 },
  garden: { module: './garden.js', fn: 'buildGarden', title: 'The inheritance garden: parents, gametes, Punnett square and offspring', scale: 'organism', scaleBar: '20 cm', scaleUnits: 1 },
};
export async function loadEnvironment(id) {
  const e = ENVIRONMENTS[id]; if (!e) throw new Error('Unknown environment ' + id);
  const mod = await import(e.module); return mod[e.fn];
}
