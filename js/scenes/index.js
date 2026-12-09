/** Environment registry: id → lazily loaded builder, HUD title, biological scale and scale bar. */
export const ENVIRONMENTS = {
  dna: { module: './dna.js', fn: 'buildDNAScene', title: 'DNA: a double helix of two strands (molecular model)', scale: 'molecule', scaleBar: '1 nm', scaleUnits: 1 },
  meiosis: { module: './meiosis.js', fn: 'buildMeiosis', title: 'Meiosis: one diploid cell → four genetically different haploid gametes', scale: 'cell', scaleBar: 'not to scale (cell about 15 µm)', scaleUnits: 0 },
  genome: { module: './genome.js', fn: 'buildGenome', title: 'The genome: body → cell → nucleus → chromosomes → DNA', scale: 'cell', scaleBar: 'each station has its own scale', scaleUnits: 0 },
  reproduction: { module: './reproduction.js', fn: 'buildReproduction', title: 'Sexual and asexual reproduction', scale: 'cell', scaleBar: 'each station has its own scale', scaleUnits: 0 },
  protein: { module: './protein.js', fn: 'buildProtein', title: 'Protein synthesis: from a gene to a folded protein', scale: 'molecule', scaleBar: 'not to scale (ribosome about 25 nm)', scaleUnits: 0 },
  clinic: { module: './clinic.js', fn: 'buildClinic', title: 'Inherited disorders, screening and sex determination', scale: 'cell', scaleBar: 'each station has its own scale', scaleUnits: 0 },
  variation: { module: './variation.js', fn: 'buildVariation', title: 'Variation: genes, environment or both?', scale: 'organism', scaleBar: '10 cm', scaleUnits: 1 },
  mutation: { module: './mutation.js', fn: 'buildMutation', title: 'Mutation lab: from a changed base to a changed protein', scale: 'molecule', scaleBar: 'not to scale', scaleUnits: 0 },
  breeding: { module: './breeding.js', fn: 'buildBreeding', title: 'Selective breeding: generation by generation', scale: 'organism', scaleBar: '1 m', scaleUnits: 1 },
  biotech: { module: './biotech.js', fn: 'buildBiotech', title: 'Genetic engineering: human insulin from bacteria, and GM crops', scale: 'molecule', scaleBar: 'not to scale', scaleUnits: 0 },
  cloning: { module: './cloning.js', fn: 'buildCloning', title: 'Cloning plants and animals', scale: 'organism', scaleBar: 'not to scale', scaleUnits: 0 },
  gallery: { module: './gallery.js', fn: 'buildGallery', title: 'The history gallery: how our understanding of genetics developed', scale: 'organism', scaleBar: '1 m', scaleUnits: 1 },
  garden: { module: './garden.js', fn: 'buildGarden', title: 'The inheritance garden: parents, gametes, Punnett square and offspring', scale: 'organism', scaleBar: '20 cm', scaleUnits: 1 },
};
export async function loadEnvironment(id) {
  const e = ENVIRONMENTS[id]; if (!e) throw new Error('Unknown environment ' + id);
  const mod = await import(e.module); return mod[e.fn];
}
