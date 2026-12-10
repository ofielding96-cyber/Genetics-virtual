/**
 * Expedition content: 9 checkpoints, 45 guided stops, 74 hotspots.
 * level: core | higher | support | beyond   (see docs/CURRICULUM_MATRIX.md)
 * sep:   true when the specification content is Biology-only (separate science, 8461 not 8464)
 * length: express | core | full   — the shortest expedition length that includes the stop
 * text:  gcse (Foundation + Higher), ks3 (simplified), higher (HT-only paragraph), advanced (Beyond GCSE)
 * Spec references are to AQA GCSE Biology 8461 section 4.6 (Inheritance, variation and evolution), with 4.1 support.
 */
export const SCALES = ['organism', 'organ', 'tissue', 'cell', 'organelle', 'molecule'];
export const SCALE_LABELS = { organism: 'Whole organism', organ: 'Organ', tissue: 'Tissue', cell: 'Cell', organelle: 'Inside the nucleus', molecule: 'Molecule' };

export const CHECKPOINTS = [
  { id: 'cp1', n: 1, mission: 'chromosomes', title: 'The genome', badge: 'Genome Explorer', icon: '🧭', summary: 'Nucleus, chromosomes, genes and the human genome.', keyLab: 'chromosomeCount' },
  { id: 'cp2', n: 2, mission: 'dna', title: 'The double helix', badge: 'DNA Architect', icon: '🧬', summary: 'DNA structure, nucleotides, base pairing and genes.', keyLab: 'basePairBuilder' },
  { id: 'cp3', n: 3, mission: 'meiosis', title: 'Meiosis', badge: 'Meiosis Master', icon: '🔀', summary: 'Making gametes: halving the chromosome number and creating variation.', keyLab: 'assortment' },
  { id: 'cp4', n: 4, mission: 'reproduction', title: 'Sexual and asexual reproduction', badge: 'Chromosome Tracker', icon: '🌱', summary: 'Fertilisation, clones, and the pros and cons of each method.', keyLab: 'reproSort' },
  { id: 'cp5', n: 5, mission: 'proteins', title: 'From gene to protein', badge: 'Protein Builder', icon: '⛓️', summary: 'The triplet code, protein synthesis and folding.', keyLab: 'codonReader' },
  { id: 'cp6', n: 6, mission: 'inheritance', title: 'The inheritance garden', badge: 'Inheritance Investigator', icon: '🌸', summary: 'Alleles, Punnett squares, probability and family trees.', keyLab: 'punnettBuilder' },
  { id: 'cp7', n: 7, mission: 'disorders', title: 'Disorders, sex and variation', badge: 'Genetic Researcher', icon: '🩺', summary: 'Cystic fibrosis, polydactyly, screening, XX/XY and variation.', keyLab: 'pedigree' },
  { id: 'cp8', n: 8, mission: 'mutation', title: 'The mutation lab', badge: 'Mutation Detective', icon: '🔎', summary: 'How changes in DNA can change proteins — or not.', keyLab: 'mutationLab' },
  { id: 'cp9', n: 9, mission: 'engineering', title: 'Biotechnology and history', badge: 'Biotechnology Specialist', icon: '🧪', summary: 'Selective breeding, genetic engineering, cloning and how genetics was discovered.', keyLab: 'geSequence' }
];

const H = (id, anchor, title, body, extra = {}) => ({ id, anchor, title, body, level: 'core', ...extra });
const q = (question, options, answer, explain, ao = 'AO1') => ({ question, options, answer, explain, ao });

export const STOPS = [
  // ───────────────────────── CHECKPOINT 1 — the genome
  {
    id: 'c1-arrival', cp: 'cp1', title: 'Where is the code of life? From body to gene', env: 'genome', view: 'body', scale: 'organism', length: 'express', level: 'core', spec: ['4.1.2.1', '4.6.1.4'],
    text: {
      gcse: 'Your genetic instructions are stored inside your cells. Follow the journey in six steps: body → cell → nucleus → chromosome → DNA → gene. At each step the view enlarges one part of the step before. Remember the order: the nucleus contains chromosomes; each chromosome is one long DNA molecule; a gene is a small section of that DNA.',
      ks3: 'Your body is made of cells. Inside most cells is a nucleus. The nucleus contains chromosomes made of DNA. DNA holds the instructions (genes) for making you.',
      advanced: 'Mature red blood cells have no nucleus, and mitochondria carry a small circular DNA of their own (inherited from the mother). Neither changes the GCSE picture: the genome is stored in the nucleus.'
    },
    terms: ['nucleus', 'chromosome', 'dna', 'gene'],
    misconceptions: ['M1'],
    controls: ['journey'],
    options: { journey: 0, gene: false },
    hotspots: [
      H('h-body', 'body', 'From body to molecule', 'The journey crosses six scales. All sizes are approximate and vary: body about 1.7 m; a body cell roughly 10–30 µm; a nucleus about 5–10 µm; a condensed chromosome a few µm long; DNA about 2 nm wide.', { check: q('Put these in order from largest to smallest.', ['cell → nucleus → chromosome → gene', 'gene → chromosome → nucleus → cell', 'nucleus → cell → gene → chromosome', 'chromosome → cell → gene → nucleus'], 0, 'A cell contains a nucleus, which contains chromosomes, which carry genes.') }),
      H('h-nucleus', 'nucleus', 'The nucleus', 'The nucleus contains the genetic material. In body cells the chromosomes are normally found in pairs.', { spec: ['4.1.2.1'] })
    ]
  },
  {
    id: 'c1-nucleus', cp: 'cp1', title: 'Inside the nucleus: long, thin chromosomes', env: 'genome', view: 'nucleus', scale: 'cell', length: 'core', level: 'core', spec: ['4.1.2.1', '4.6.1.4'],
    text: {
      gcse: 'When a cell is not dividing, its 46 chromosomes are long, thin threads spread throughout the nucleus. They are still there: they are just too thin to see as separate rods with a light microscope. Just before a cell divides, each chromosome is copied and coils up until it is short and thick, which is how chromosomes are usually drawn. Use the button to watch this happen.',
      ks3: 'Chromosomes are always in the nucleus. Most of the time they are long and thin. Before a cell divides they coil up and become easy to see.',
      advanced: 'The loose form is called chromatin. Each chromosome occupies its own region (a "territory") of the nucleus; the model shows this in a simplified way, with far shorter, thicker threads than real chromatin. The nucleolus makes parts of ribosomes.'
    },
    terms: ['chromosome', 'chromatin'],
    misconceptions: ['M2'],
    controls: ['condense'],
    hotspots: [
      H('h-chromatin', 'chromatin', 'Long, thin chromosomes', 'Each thread is part of one chromosome: DNA wound round proteins. A human nucleus contains 46 chromosomes.', { misconceptions: ['M2'], check: q('When does a cell have chromosomes?', ['All the time; they become short and thick before division', 'Only when it is dividing', 'Only in the sex organs', 'Only in the egg and sperm'], 0, 'Chromosomes are always present; they condense before division.') }),
      H('h-envelope', 'envelope', 'Nuclear envelope', 'A double membrane surrounds the nucleus. Pores let molecules in and out, including the template copies used to make proteins (Checkpoint 5).', { level: 'support' })
    ]
  },
  {
    id: 'c1-karyotype', cp: 'cp1', title: '46 chromosomes in 23 pairs', env: 'genome', view: 'karyotype', scale: 'organelle', length: 'express', level: 'core', spec: ['4.1.2.1', '4.6.1.8'],
    text: {
      gcse: 'A karyotype shows a person\'s chromosomes arranged in pairs. Ordinary human body cells contain 23 pairs: 46 chromosomes. One chromosome of each pair came from the mother (in the egg) and one from the father (in the sperm). The two chromosomes of a pair carry the same genes in the same places, but may carry different versions (alleles) of those genes. Each chromosome here is drawn as it looks just before division: copied, so it is two identical copies joined together. An X shape is ONE copied chromosome, not a pair.',
      ks3: 'Humans have 46 chromosomes in 23 pairs. You got one of each pair from your mother and one from your father.',
      advanced: 'The two identical copies are sister chromatids, joined at the centromere; the two chromosomes of a pair are a homologous pair. Chromosomes are numbered roughly from largest (1) to smallest (open the chromosome inspector to see the numbers). Chromosome 21 is actually slightly smaller than 22. The centromere position (central or near one end) helps identify each one.'
    },
    terms: ['chromosome', 'allele'],
    misconceptions: ['M3', 'M4', 'M5'],
    lab: 'chromosomeCount',
    controls: ['sex', 'chrNumbers'],
    options: { sex: 'XX', numbers: false },
    hotspots: [
      H('h-pair1', 'pair1', 'A pair of chromosomes', 'Pair 1: two chromosomes, one from each parent, carrying the same genes. Each is drawn as an X because it has been copied ready for division. (Advanced: a homologous pair; each X is two sister chromatids.)', { misconceptions: ['M5'], check: q('An X-shaped chromosome in a karyotype is…', ['one chromosome that has been copied: two identical copies joined together', 'a pair of chromosomes from the mother and father', 'two different genes', 'one copy and one gene'], 0, 'The two arms are identical copies of one chromosome; the two chromosomes of a pair come from different parents.', 'AO2') }),
      H('h-sexchr', 'sexChromosomes', 'Pair 23: the sex chromosomes', '22 pairs control characteristics only. Pair 23 carries the genes that determine sex: XX in females, XY in males. Switch between XX and XY below.', { spec: ['4.6.1.8'], check: q('How many pairs of chromosomes control characteristics only (not sex)?', ['22', '23', '46', '44'], 0, '22 pairs + 1 pair of sex chromosomes = 23 pairs.') }),
      H('h-number', 'karyotype', 'Is a bigger number better?', 'Chromosome number does not show how complex an organism is: a potato has 48 chromosomes and a dog 78.', { level: 'support', misconceptions: ['M4'] })
    ]
  },
  {
    id: 'c1-packaging', cp: 'cp1', title: 'Packing about 2 metres of DNA', env: 'genome', view: 'packaging', scale: 'molecule', length: 'full', level: 'support', spec: ['4.6.1.4'],
    text: {
      gcse: 'A typical human diploid nucleus contains approximately two metres of DNA (all 46 chromosomes joined end to end), yet the nucleus is only about 6 µm across (sizes vary). DNA is wound around proteins, coiled, and coiled again. Follow the ladder from a chromosome to the double helix: every chromosome is one continuous DNA molecule.',
      ks3: 'DNA is very long and thin. It is wound up tightly so it fits inside the nucleus.',
      advanced: 'DNA wraps about 1.7 turns round eight histone proteins to form a nucleosome ("beads on a string"); nucleosomes coil into fibres that fold into loops.'
    },
    terms: ['dna'],
    hotspots: [
      H('h-wound', 'wound', 'DNA wound round proteins', 'Winding round proteins (histones: beyond GCSE) shortens DNA about seven times. Further coiling packs it much more.', { level: 'beyond' }),
      H('h-helix-ladder', 'dna', 'One molecule', 'However tightly it is packed, each chromosome is still one double-stranded DNA molecule, with genes along its length.', { check: q('What is a chromosome made of?', ['One long DNA molecule (with proteins)', 'Many separate genes joined by protein', 'Protein only', 'Two DNA molecules from each parent'], 0, 'One chromosome = one DNA molecule (two identical copies after copying).') })
    ]
  },
  {
    id: 'c1-genome', cp: 'cp1', title: 'The human genome', env: 'genome', view: 'overview', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.1.4'], options: { gene: true },
    text: {
      gcse: 'The genome of an organism is the entire genetic material of that organism. The whole human genome has now been studied (sequenced). Understanding it matters for three reasons: searching for genes linked to different types of disease; understanding and treating inherited disorders; and tracing human migration patterns from the past, by comparing DNA from people living in different places today.',
      ks3: 'The genome is all of an organism\'s DNA. Scientists have read the whole human genome. This helps find genes linked to disease and helps us learn where our ancestors lived.',
      advanced: 'The human genome is about 3.1 billion base pairs and contains about 20 000 protein-coding genes; only about 1–2% of it codes for proteins.'
    },
    terms: ['genome', 'gene'],
    lab: 'genomeUses',
    hotspots: [
      H('h-genome-def', 'karyotype', 'Genome = all of it', 'Genome means all the genetic material: every chromosome and every gene, plus the DNA between genes.', { check: q('The genome of an organism is…', ['all the genetic material of that organism', 'one gene', 'the chromosomes in a gamete only', 'the proteins it makes'], 0, 'The entire genetic material.') }),
      H('h-genome-use', 'dna', 'Why study it?', 'Three uses in the specification: disease genes; inherited disorders; human migration.', { check: q('Which is one reason given for understanding the human genome?', ['Tracing human migration patterns from the past', 'Making identical twins', 'Choosing eye colour for fun', 'Changing a person\'s blood group'], 0, 'Disease genes, inherited disorders and migration.', 'AO1') })
    ]
  },

  // ───────────────────────── CHECKPOINT 2 — the double helix
  {
    id: 'c2-helix', cp: 'cp2', title: 'The double helix', env: 'dna', view: 'overview', scale: 'molecule', length: 'express', level: 'core', spec: ['4.6.1.4', '4.6.1.5'],
    text: {
      gcse: 'DNA is a polymer made of two strands that twist around each other to form a double helix. Each strand has a backbone of alternating sugar and phosphate sections (outside), and a base attached to each sugar (inside). The bases on one strand pair with bases on the other, holding the two strands together like the rungs of a twisted ladder. The ring marks one nucleotide, the repeating unit (next stop). Open the scale inspector to see how small the helix is.',
      ks3: 'DNA has two strands twisted into a double helix, like a twisted ladder. The sides are sugar and phosphate; the rungs are pairs of bases.',
      advanced: 'The model is drawn to scale: about 2 nm wide, with one full turn every 10.5 base pairs (about 3.6 nm). B-DNA is right-handed. The strands are antiparallel: one runs 5′→3′ upwards, the other 5′→3′ downwards. Because the sugars of a base pair are not opposite each other, the helix has a wide major groove and a narrow minor groove, where proteins can "read" the bases.'
    },
    terms: ['dna', 'polymer', 'doubleHelix', 'base'],
    misconceptions: ['M1'],
    controls: ['dnaSpin', 'dnaPart', 'dnaScale'],
    options: { spin: true, part: 'all', scale: false },
    hotspots: [
      H('h-backbone', 'backbone', 'Sugar–phosphate backbone', 'Alternating sugar and phosphate sections make the long strands. The backbone is continuous: it does not break between genes.', { spec: ['4.6.1.5'], sep: true, check: q('The backbone of each DNA strand is made of…', ['alternating sugar and phosphate', 'alternating A and T', 'amino acids', 'bases joined end to end'], 0, 'Sugar and phosphate alternate; bases are attached to the sugars.') }),
      H('h-basepair', 'basepair', 'Bases inside', 'The four bases are A, T, C and G. Each base is attached to a sugar on one strand and pairs with a base on the other strand.', { spec: ['4.6.1.5'], sep: true }),
      H('h-grooves', 'major', 'Major and minor grooves', 'The two strands are not evenly spaced, so the helix has a wide (major) and a narrow (minor) groove.', { level: 'beyond' }),
      H('h-turn', 'turn', 'To scale', 'One complete turn: 10.5 base pairs, about 3.6 nm. Width: about 2 nm.', { level: 'beyond', check: q('About how wide is a DNA double helix?', ['2 nm', '2 µm', '2 mm', '20 µm'], 0, 'About 2 nm: far too narrow to see with a light microscope.', 'AO2') })
    ]
  },
  {
    id: 'c2-nucleotide', cp: 'cp2', title: 'Nucleotides: the repeating units', env: 'dna', view: 'nucleotide', scale: 'molecule', length: 'core', level: 'core', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'DNA is a polymer made from four different nucleotides. Each nucleotide is a common sugar and a phosphate group, with one of four different bases attached to the sugar. The simple model shows the three parts as shapes: phosphate (circle), sugar (pentagon) and base (rectangle). Only the base differs between the four nucleotides (A, C, G or T). An optional detailed model shows the real molecule; you do not need to know the structures of the bases or identify any atoms.',
      ks3: 'DNA is made of small units called nucleotides. Each one has a sugar, a phosphate and a base.',
      advanced: 'The detailed model is deoxyadenosine monophosphate (dAMP), the nucleotide with adenine. The sugar is deoxyribose. The base is joined to carbon 1′ of the sugar and the phosphate to carbon 5′. In the strand, the 3′ oxygen of one sugar bonds to the phosphate of the next nucleotide. Adenine and guanine have two rings (purines); thymine and cytosine have one (pyrimidines).'
    },
    terms: ['nucleotide', 'base', 'polymer'],
    controls: ['nucleotideView', 'dnaPart'],
    options: { spin: false, part: 'all', nucleotideView: 'schematic' },
    lab: 'nucleotideBuilder',
    hotspots: [
      H('h-nuc-phosphate', 'phosphate', 'Phosphate group', 'The phosphate group links the sugar of one nucleotide to the sugar of the next, making the backbone. (Detailed model: one phosphorus atom with four oxygens; you do not need to know this.)', { sep: true }),
      H('h-nuc-sugar', 'sugar', 'Sugar', 'A five-carbon sugar (deoxyribose: beyond GCSE). The same sugar is in every DNA nucleotide.', { sep: true, check: q('What part is the same in all four DNA nucleotides?', ['The sugar and the phosphate', 'The base', 'The base and the sugar', 'Nothing'], 0, 'Only the base differs.', 'AO1') }),
      H('h-nuc-base', 'base', 'Base', 'This base is adenine (A). The four nucleotides differ only in their base.', { sep: true })
    ]
  },
  {
    id: 'c2-pairing', cp: 'cp2', title: 'Complementary base pairing', env: 'dna', view: 'pairs', scale: 'molecule', length: 'express', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'In the complementary strands, C is always linked to G on the opposite strand, and T is always linked to A. So if you know the bases on one strand, you can work out the other. Try the base-pair builder: choose the bases for strand 2. A base that does not pair leaves a gap; the model never forces a wrong pair to fit.',
      ks3: 'A always pairs with T. C always pairs with G.',
      higher: 'Higher Tier: complementary base pairing (A–T, C–G) is HT content.',
      advanced: 'A–T pairs are held by two hydrogen bonds and C–G pairs by three (turn on hydrogen bonds). A purine always pairs with a pyrimidine, so every rung is the same width. This is why, in double-stranded DNA, %A = %T and %C = %G (Chargaff\'s rules).'
    },
    terms: ['complementary', 'base'],
    misconceptions: ['M13'],
    controls: ['hbonds', 'dnaSpin'],
    options: { spin: false, hbonds: false, part: 'all', scale: false, gene: false },
    lab: 'basePairBuilder',
    hotspots: [
      H('h-pair-rule', 'basepair', 'A–T and C–G', 'Look along the rungs: every A faces a T and every C faces a G.', { level: 'higher', sep: true, misconceptions: ['M13'], check: q('One strand reads A T T G C. What is the complementary strand?', ['T A A C G', 'A T T G C', 'U A A C G', 'G C C A T'], 0, 'A↔T, C↔G.', 'AO2') }),
      H('h-chargaff', 'helix', 'Counting bases', 'If 30% of the bases in a double-stranded DNA are A, then 30% are T, leaving 40% for C + G: 20% each.', { level: 'higher', sep: true, check: q('In double-stranded DNA, 22% of bases are G. What percentage are A?', ['28%', '22%', '56%', '78%'], 0, 'G = C = 22%, so A + T = 56%, A = 28%.', 'AO2') })
    ]
  },
  {
    id: 'c2-gene', cp: 'cp2', title: 'A gene is a section of DNA', env: 'dna', view: 'gene', scale: 'molecule', length: 'express', level: 'core', spec: ['4.6.1.4'],
    text: {
      gcse: 'A gene is a small section of DNA on a chromosome. The gold section of the backbone is a gene: it is part of the same continuous molecule, not a separate object. Each gene codes for a particular sequence of amino acids, to make a specific protein. Real genes are usually thousands of base pairs long; this model gene is 42 base pairs and codes for 13 amino acids, so you can follow every base.',
      ks3: 'A gene is a short part of DNA. It carries the instructions for making one protein.',
      advanced: 'Most human genes contain introns, sections that are removed from the copy before the protein is made. The model gene has none (Checkpoint 9 explains why this matters in genetic engineering).'
    },
    terms: ['gene', 'protein', 'aminoAcid'],
    misconceptions: ['M1', 'M16'],
    controls: ['geneToggle'],
    options: { gene: true, spin: false },
    hotspots: [
      H('h-gene', 'gene', 'The model gene', 'Bases 7–48 of this molecule. Its base sequence starts ATG GCT AAA … and codes for the amino acids Met–Ala–Lys…', { misconceptions: ['M1'], check: q('Which statement about genes is correct?', ['A gene is a small section of a DNA molecule', 'A gene is a separate molecule from DNA', 'A gene is a protein', 'Each chromosome is one gene'], 0, 'Genes are sections of DNA; each chromosome carries many genes.') }),
      H('h-gene-protein', 'basepair', 'Genes code for proteins', 'A gene codes for a sequence of amino acids. The protein made then helps produce a characteristic.', { misconceptions: ['M16'] })
    ]
  },

  // ───────────────────────── CHECKPOINT 3 — meiosis
  {
    id: 'c3-why', cp: 'cp3', title: 'Why gametes need half', env: 'meiosis', view: 'overview', scale: 'cell', length: 'express', level: 'core', spec: ['4.6.1.2'],
    text: {
      gcse: 'Body cells have two sets of chromosomes (diploid; 46 in humans). If gametes also had 46, the zygote would have 92, and the number would double in every generation. Meiosis halves the number of chromosomes in gametes (haploid: 23 in humans), and fertilisation restores the full number. The model cell has 3 pairs (2n = 6) so you can follow every chromosome.',
      ks3: 'Egg and sperm cells only have half the normal number of chromosomes. When they join, the baby has the full number.',
      advanced: 'Ploidy: n is the number of chromosomes in one set. Humans: n = 23, 2n = 46. Meiosis is a reduction division.'
    },
    terms: ['meiosis', 'gamete', 'diploid', 'haploid'],
    misconceptions: ['M7'],
    controls: ['meiosisStep', 'alleles'],
    options: { mode: 'meiosis', jump: 0, crossover: false, alleles: false },
    hotspots: [
      H('h-diploid', 'cell', 'Diploid body cell', 'Three pairs of chromosomes: teal plain ones came from the mother, amber banded ones from the father.', { check: q('A human sperm cell contains…', ['23 chromosomes', '46 chromosomes', '23 pairs of chromosomes', '92 chromosomes'], 0, 'Gametes have one set: 23 chromosomes (not 23 pairs).', 'AO1') }),
      H('h-halve', 'pair', 'Halving', 'Meiosis produces cells with ONE chromosome from each pair.', { check: q('Why must meiosis halve the chromosome number?', ['So that fertilisation restores the normal number', 'So gametes can move faster', 'To make cells identical', 'Because half the genes are not needed'], 0, 'Gametes fuse at fertilisation; halving keeps the number constant from one generation to the next.', 'AO2') })
    ]
  },
  {
    id: 'c3-divisions', cp: 'cp3', title: 'Copy, then divide twice', env: 'meiosis', view: 'overview', scale: 'cell', length: 'express', level: 'core', spec: ['4.6.1.2'],
    text: {
      gcse: 'When a cell divides to form gametes: copies of the genetic information are made; the cell divides twice; four gametes are formed, each with a single set of chromosomes. Step through and watch the counters: after copying there are still 6 chromosomes, but each is now two identical copies joined together. After the first division each cell has 3 chromosomes, one from each pair. After the second division the copies have separated into four cells. You do not need to learn the names of the stages.',
      ks3: 'The cell copies its chromosomes, then divides twice. This makes four sex cells.',
      advanced: 'Each copied chromosome is two sister chromatids. Meiosis I separates homologous chromosomes (prophase I, metaphase I, anaphase I, telophase I); meiosis II separates sister chromatids, like mitosis. There is no DNA replication between the two divisions.'
    },
    terms: ['meiosis', 'gamete', 'chromosome'],
    misconceptions: ['M6', 'M7'],
    controls: ['meiosisStep', 'alleles'],
    options: { mode: 'meiosis', jump: 1, crossover: false, alleles: false },
    lab: 'meiosisSequence',
    hotspots: [
      H('h-copy', 'chromosome', 'Copies made', 'Copying the genetic information doubles the amount of DNA, but not the number of chromosomes: each copy stays joined to its original.', { misconceptions: ['M6'], check: q('After its DNA is copied, a human cell about to make gametes has…', ['46 chromosomes, each made of two identical copies', '92 chromosomes', '23 chromosomes', '46 separate copies only'], 0, 'The copies stay joined, so there are still 46 chromosomes until the copies separate.', 'AO2') }),
      H('h-equator', 'equator', 'Lining up and pulling apart', 'In the first division the chromosomes of each pair go to opposite ends; in the second, the two copies of each chromosome separate.', { level: 'support' }),
      H('h-four', 'gamete', 'Four gametes', 'Meiosis makes four haploid cells. In humans, each has 23 chromosomes.', { misconceptions: ['M7'], check: q('How many cells are produced from one cell by meiosis?', ['4', '2', '1', '8'], 0, 'Two divisions → four cells.') })
    ]
  },
  {
    id: 'c3-assortment', cp: 'cp3', title: 'Why every gamete is different', env: 'meiosis', view: 'equator', scale: 'cell', length: 'core', level: 'core', spec: ['4.6.1.2', '4.6.1.1'],
    text: {
      gcse: 'All gametes are genetically different from each other. One reason: in the first division, each pair lines up independently, so which chromosome of each pair goes into which cell is random. With 3 pairs there are 2 × 2 × 2 = 8 possible combinations; with 23 pairs there are 2²³, over 8 million. Use "New random arrangement" and compare the alleles in each gamete. Across many cells, all 8 combinations appear.',
      ks3: 'The chromosomes are shared out in a random way, so each sex cell gets a different mix.',
      advanced: 'This is independent assortment (Mendel\'s second law, for genes on different chromosomes). Without crossing over, the two gametes from each first-division cell are identical; crossing over makes all four different.'
    },
    terms: ['variation', 'gamete'],
    misconceptions: ['M8'],
    controls: ['meiosisStep', 'reroll'],
    options: { mode: 'meiosis', jump: 3, crossover: false, alleles: true },
    lab: 'assortment',
    hotspots: [
      H('h-orient', 'equator', 'Random lining up', 'Which way each pair lines up is random, and independent of the other pairs. The scene, the counters and the gamete labels all use the same result.', { check: q('A species has 4 pairs of chromosomes. How many combinations of chromosomes can its gametes have from the random lining up of pairs alone?', ['16', '8', '4', '2'], 0, '2⁴ = 16.', 'AO2') }),
      H('h-gamete-alleles', 'gamete', 'Read the gametes', 'Each gamete label lists the alleles on its chromosomes (A/a and B/b on pair 1, D/d on pair 2, E/e on pair 3).', { misconceptions: ['M8'] })
    ]
  },
  {
    id: 'c3-crossing', cp: 'cp3', title: 'Crossing over (beyond GCSE)', env: 'meiosis', view: 'pair', scale: 'cell', length: 'full', level: 'beyond', spec: ['4.6.1.2'],
    text: {
      gcse: 'Turn on crossing over. While the chromosomes of a pair lie side by side, a non-sister chromatid of each exchanges a matching section. Each chromatid stays one continuous piece of DNA, but now it carries a mixture of maternal and paternal alleles. Now all four gametes are different.',
      ks3: 'Partner chromosomes can swap pieces, which mixes the genes even more.',
      advanced: 'Crossing over happens at chiasmata in prophase I. Genes close together on a chromosome are less likely to be separated (linkage).'
    },
    terms: ['crossingOver'],
    controls: ['meiosisStep', 'crossover'],
    options: { mode: 'meiosis', jump: 2, crossover: true, alleles: true },
    hotspots: [
      H('h-cross', 'pair', 'Exchanged sections', 'Look at the inner chromatids: amber with a teal end, and teal with an amber end.', { level: 'beyond' })
    ]
  },
  {
    id: 'c3-compare', cp: 'cp3', title: 'Meiosis and mitosis compared', env: 'meiosis', view: 'overview', scale: 'cell', length: 'core', level: 'core', spec: ['4.6.1.1', '4.1.2.2'],
    text: {
      gcse: 'Switch to mitosis to compare. Mitosis (covered in the Cellular Expedition) is used for growth, repair and asexual reproduction: one division, two daughter cells, each diploid and genetically identical to the parent cell. Meiosis makes gametes: two divisions, four cells, each haploid and genetically different. Meiosis leads to non-identical cells being formed; mitosis leads to identical cells.',
      ks3: 'Mitosis makes two identical body cells. Meiosis makes four different sex cells with half the chromosomes.',
      advanced: 'In mitosis homologous chromosomes do not pair, and there is no crossing over.'
    },
    terms: ['mitosis', 'meiosis'],
    misconceptions: ['M7'],
    controls: ['meiosisMode', 'meiosisStep', 'alleles'],
    options: { mode: 'mitosis', jump: 0, alleles: false },
    lab: 'mitosisMeiosisSort',
    hotspots: [
      H('h-mito', 'cell', 'Mitosis: two identical cells', 'The two daughter cells get one copy of every chromosome, so both have all 6 chromosomes.', { check: q('Which statement is true of meiosis but NOT mitosis?', ['It produces genetically different cells', 'It involves copying DNA', 'It happens in plants', 'It produces new cells'], 0, 'Both copy DNA; only meiosis makes non-identical cells.', 'AO1') }),
      H('h-oogenesis', 'gamete', 'In real ovaries', 'In females, the divisions are uneven: one large egg and small cells that break down. In males, four sperm form.', { level: 'beyond' })
    ]
  },

  // ───────────────────────── CHECKPOINT 4 — reproduction
  {
    id: 'c4-sexual', cp: 'cp4', title: 'Sexual reproduction: two parents', env: 'reproduction', view: 'fertilisation', scale: 'cell', length: 'express', level: 'core', spec: ['4.6.1.1'],
    text: {
      gcse: 'Sexual reproduction involves the joining (fusion) of male and female gametes: sperm and egg cells in animals; pollen and egg cells in flowering plants. There is mixing of genetic information, which leads to variety in the offspring. The formation of gametes involves meiosis.',
      ks3: 'Sexual reproduction needs two parents. A sperm and an egg join. The baby is a mix of both parents.',
      advanced: 'In flowering plants, pollen delivers male nuclei; one fuses with the egg cell inside the ovule.'
    },
    terms: ['sexualReproduction', 'gamete', 'fertilisation'],
    controls: ['fert'],
    options: { fert: 0 },
    hotspots: [
      H('h-sperm', 'sperm', 'Sperm cells', 'Each sperm is haploid: 23 chromosomes. Each one carries a different combination of the father\'s alleles.', { check: q('In flowering plants, the male gamete is carried in…', ['pollen', 'the egg cell', 'the ovary wall', 'the seed'], 0, 'Pollen and egg cells are the gametes in flowering plants.') }),
      H('h-egg', 'egg', 'The egg', 'The egg is haploid: 23 chromosomes. It is much larger than a sperm because it contains food stores (cytoplasm) for the early embryo.')
    ]
  },
  {
    id: 'c4-fertilisation', cp: 'cp4', title: 'Fertilisation restores the number', env: 'reproduction', view: 'fertilisation', scale: 'cell', length: 'express', level: 'core', spec: ['4.6.1.2'],
    text: {
      gcse: 'Fertilisation usually happens in the oviduct (egg tube), not the uterus. The nuclei of the egg and sperm fuse: 23 + 23 = 46 chromosomes, 23 pairs. Gametes join at fertilisation to restore the normal number of chromosomes. The new cell (zygote) divides by mitosis; the number of cells increases and, as the embryo develops, cells differentiate. Days later, the embryo reaches the uterus and implants in its lining: implantation is a separate event from fertilisation.',
      ks3: 'When the sperm and egg join, the new cell has the full 46 chromosomes. It divides again and again to grow into a baby.',
      advanced: 'The zygote reaches the uterus as a blastocyst about 5 days after fertilisation; implantation begins around day 6–7.'
    },
    terms: ['fertilisation', 'zygote', 'mitosis', 'differentiation'],
    misconceptions: ['M9', 'M10'],
    controls: ['fert'],
    options: { fert: 2 },
    lab: 'chromosomeCount',
    hotspots: [
      H('h-zygote', 'zygote', 'The zygote', 'Diploid: 46 chromosomes, 23 from each parent. It divides by MITOSIS, not meiosis, to form an embryo.', { misconceptions: ['M10'], check: q('The zygote divides to form an embryo by…', ['mitosis', 'meiosis', 'fertilisation', 'binary fission'], 0, 'Growth uses mitosis; meiosis only makes gametes.', 'AO1') }),
      H('h-oviduct', 'oviduct', 'Where it happens', 'Usually in the oviduct. The embryo implants in the uterus lining several days later.', { misconceptions: ['M9'], check: q('Where does fertilisation usually take place in humans?', ['Oviduct (egg tube)', 'Uterus lining', 'Ovary', 'Vagina'], 0, 'Fertilisation: oviduct. Implantation: uterus.') })
    ]
  },
  {
    id: 'c4-asexual', cp: 'cp4', title: 'Asexual reproduction: one parent', env: 'reproduction', view: 'runners', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.1.1'],
    text: {
      gcse: 'Asexual reproduction involves only one parent and no fusion of gametes. There is no mixing of genetic information, so the offspring are genetically identical to the parent and to each other: they are clones. Only mitosis is involved. Strawberry plants grow sideways stems called runners; plantlets form along them and root. Potato plants store starch in underground stem tubers, and each tuber can grow into a new plant.',
      ks3: 'Asexual reproduction needs only one parent. The young are exact genetic copies called clones.',
      advanced: 'Clones have the same genes but can still differ because of their environment (see variation, Checkpoint 7).'
    },
    terms: ['asexualReproduction', 'clone', 'mitosis'],
    misconceptions: ['M12'],
    lab: 'reproSort',
    hotspots: [
      H('h-runner', 'runner', 'Runner (stolon)', 'A sideways stem along the soil surface. New plantlets form at nodes.', { check: q('A strawberry plantlet on a runner is genetically…', ['identical to the parent plant', 'a mix of two parents', 'half the parent\'s genes', 'completely different'], 0, 'Asexual: one parent, mitosis only, clones.', 'AO2') }),
      H('h-plantlet', 'plantlet', 'A clone', 'Made by mitosis from the parent\'s cells, so its genes are identical.'),
      H('h-tuber', 'tuber', 'Potato tubers', 'Each tuber is a swollen underground stem. "Eyes" sprout into new, genetically identical plants.')
    ]
  },
  {
    id: 'c4-microbes', cp: 'cp4', title: 'Yeast and bacteria', env: 'reproduction', view: 'bacteria', scale: 'cell', length: 'core', level: 'support', spec: ['4.6.1.1'],
    text: {
      gcse: 'Yeast is a single-celled fungus. It reproduces asexually by budding: a small bud grows out, receives a copy of the nucleus (by mitosis) and separates. Bacteria reproduce asexually by binary fission. Binary fission is not mitosis: bacteria have no nucleus. The circular chromosome is copied, and the cell splits into two identical cells.',
      ks3: 'Yeast grows little buds that break off. Bacteria split in half. Both make identical copies.',
      advanced: 'Under favourable conditions some bacteria divide every 20 minutes. Yeast can also reproduce sexually when conditions are poor.'
    },
    terms: ['binaryFission', 'clone'],
    misconceptions: ['M11'],
    hotspots: [
      H('h-bud', 'bud', 'Budding', 'The bud is genetically identical to the parent yeast cell.', { level: 'support' }),
      H('h-fission', 'fission', 'Binary fission ≠ mitosis', 'No nucleus, no spindle: the DNA loop is copied and the cell splits.', { level: 'support', misconceptions: ['M11'], check: q('Why is binary fission in bacteria not called mitosis?', ['Bacteria have no nucleus', 'It makes four cells', 'It needs two parents', 'It halves the DNA'], 0, 'Mitosis is division of a nucleus; bacteria have none.', 'AO2') })
    ]
  },
  {
    id: 'c4-compare', cp: 'cp4', title: 'Which is better? It depends', env: 'reproduction', view: 'both', scale: 'organism', length: 'core', level: 'core', sep: true, spec: ['4.6.1.3'],
    text: {
      gcse: 'Sexual reproduction produces variation in the offspring. If the environment changes, variation gives a survival advantage by natural selection, and humans can use it in selective breeding to increase food production. Asexual reproduction needs only one parent; it is more time- and energy-efficient as there is no need to find a mate; it is faster; and many identical offspring can be produced when conditions are favourable. Some organisms use both: malaria parasites reproduce asexually in the human host and sexually in the mosquito; many fungi reproduce asexually by spores and sexually to give variation; many plants produce seeds sexually and reproduce asexually by runners (strawberries) or bulb division (daffodils).',
      ks3: 'Sexual reproduction gives variety. Asexual reproduction is quicker and needs only one parent. Some living things can do both.',
      advanced: 'A population of clones can be wiped out by a single new disease, as happened to the Gros Michel banana in the 1950s.'
    },
    terms: ['variation', 'naturalSelection'],
    misconceptions: ['M12'],
    lab: 'reproProsCons',
    hotspots: [
      H('h-malaria', 'malaria', 'Malaria parasite', 'Asexual in the human host (many copies quickly); sexual in the mosquito (variation).', { sep: true, check: q('Where does the malaria parasite reproduce sexually?', ['In the mosquito', 'In the human liver', 'In red blood cells', 'In water'], 0, 'Sexually in the mosquito, asexually in the human host.') }),
      H('h-fungus', 'fungus', 'Fungi', 'Many fungi release spores made asexually, and also reproduce sexually to give variation.', { sep: true }),
      H('h-bulb', 'bulb', 'Daffodils', 'Seeds from flowers (sexual) and new bulbs by division (asexual).', { sep: true, check: q('Give an advantage of asexual reproduction for a plant in a stable environment.', ['Many offspring quickly, all suited to those conditions', 'More variation', 'Protection from all diseases', 'It needs pollinators'], 0, 'Fast and efficient; clones suit unchanging conditions.', 'AO3') })
    ]
  },

  // ───────────────────────── CHECKPOINT 5 — proteins
  {
    id: 'c5-code', cp: 'cp5', title: 'Stage 1 · Genetic instructions: the triplet code', env: 'protein', view: 'instructions', scale: 'molecule', length: 'express', level: 'core', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'A sequence of three bases is the code for a particular amino acid. The order of bases in a gene controls the order in which amino acids are assembled to produce a particular protein. The highlighted three bases (G C T) code for one amino acid. The model gene is 42 bases long: 14 triplets. Thirteen of them code for the 13 amino acids of the model protein; the last triplet codes for no amino acid, because it marks the end of the gene.',
      ks3: 'The bases are read in groups of three. Each group of three is the code for one amino acid.',
      advanced: 'The triplets of the copy (mRNA) are called codons. The first, AUG (ATG in the gene), codes for methionine and is the start codon; the last, UAA, is a stop codon. There are 4³ = 64 triplets but only 20 amino acids, so most amino acids have more than one codon (the code is degenerate). Three of the 64 codons are stop signals, which code for no amino acid.'
    },
    terms: ['triplet', 'aminoAcid', 'protein'],
    lab: 'codonReader',
    controls: ['proteinStage'],
    options: { pStage: 0, labels: true },
    hotspots: [
      H('h-triplet', 'gene', 'Three bases = one amino acid', 'Each group of three bases codes for one amino acid: GCT → Ala, AAA → Lys…', { sep: true, check: q('A section from the middle of a gene is 900 bases long. How many amino acids does this section code for?', ['300', '900', '2700', '450'], 0, 'Three bases code for one amino acid: 900 ÷ 3 = 300.', 'AO2') }),
      H('h-order', 'chain', 'Order matters', 'Change the order of bases and you can change the order of amino acids, and so the protein\'s shape.', { sep: true })
    ]
  },
  {
    id: 'c5-synthesis', cp: 'cp5', title: 'Stages 2–3 · Copying the gene, then building the protein', env: 'protein', view: 'overview', scale: 'molecule', length: 'express', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'Stage 2, copying: a copy (template) of the gene\'s base sequence is made in the nucleus. It is small enough to leave the nucleus. Stage 3, building: proteins are made in the cytoplasm on ribosomes, according to the template. Carrier molecules each bring a specific amino acid to add to the growing chain in the correct order, set by the triplets of the template. Only the triplet being read is highlighted. Use the stage control or Play.',
      ks3: 'A copy of the gene goes to a ribosome. The ribosome joins amino acids in the right order to build a protein.',
      higher: 'Higher Tier: this description of protein synthesis is HT content. You are not expected to know the names mRNA or tRNA.',
      advanced: 'Beyond GCSE: making the template is transcription; the template is messenger RNA (mRNA), which uses the base U (uracil) in place of T. Reading it at the ribosome is translation. The carrier molecules are transfer RNA (tRNA), each with an anticodon complementary to a codon of the mRNA. Translation starts at the start codon AUG and ends at a stop codon.'
    },
    terms: ['ribosome', 'template', 'carrierMolecule'],
    misconceptions: ['M14'],
    controls: ['proteinStage', 'proteinPlay'],
    options: { pStage: 1, labels: true },
    lab: 'proteinSequence',
    hotspots: [
      H('h-template', 'template', 'The template', 'A copy of the gene\'s base sequence. It carries the code from the nucleus to a ribosome. (Advanced: it is mRNA, and uses U in place of T.)', { level: 'higher', sep: true, misconceptions: ['M14'], check: q('Why is a template copy of the gene made, rather than the DNA leaving the nucleus?', ['The copy can leave the nucleus to the ribosome; the DNA stays protected inside', 'DNA cannot be read', 'Ribosomes are inside the nucleus', 'The copy is stronger than DNA'], 0, 'The DNA stays in the nucleus; the template carries the code to the ribosome.', 'AO2') }),
      H('h-ribosome', 'ribosome', 'Ribosome', 'Ribosomes join amino acids in the order set by the template.', { level: 'higher', sep: true }),
      H('h-carrier', 'carrier', 'Carrier molecules', 'Each carrier brings one specific amino acid (tRNA: beyond GCSE).', { level: 'higher', sep: true, check: q('What do carrier molecules do in protein synthesis?', ['Bring specific amino acids to the ribosome in the correct order', 'Copy the DNA', 'Carry the protein out of the cell', 'Cut the DNA'], 0, 'They bring amino acids to add to the growing chain.') })
    ]
  },
  {
    id: 'c5-folding', cp: 'cp5', title: 'Stage 4 · Folding: shape gives each protein its job', env: 'protein', view: 'folding', scale: 'molecule', length: 'core', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'When the chain of amino acids is complete, it folds up to form a unique shape. This shape enables the protein to do its job. Proteins can be enzymes (an active site that fits a substrate), hormones (a shape that fits receptors on target cells) or structural proteins such as collagen (strong fibres in skin, tendons and bone). Not all proteins are enzymes. The animation is a model: it shows that a chain folds into a specific shape, but it does not predict how a real protein folds.',
      ks3: 'The chain folds into a special shape. The shape lets the protein do its job.',
      higher: 'Higher Tier: folding into a unique shape is HT content.',
      advanced: 'Folding depends on interactions between amino acids: hydrophobic ones tend to be buried inside. Levels of structure: primary (sequence), secondary (helices and sheets), tertiary (overall fold), quaternary (several chains).'
    },
    terms: ['enzyme', 'activeSite', 'protein'],
    misconceptions: ['M15'],
    controls: ['proteinStage'],
    options: { pStage: 3, labels: true },
    hotspots: [
      H('h-active', 'activeSite', 'Active site', 'In the model, the 5th, 6th and 7th amino acids (Phe, His, Glu) line the active site, where the substrate fits.', { level: 'higher', sep: true }),
      H('h-types', 'enzyme', 'Not just enzymes', 'Enzymes, hormones (e.g. insulin) and structural proteins (collagen) are all proteins.', { level: 'higher', sep: true, misconceptions: ['M15'], check: q('Which of these is a structural protein named in the specification?', ['Collagen', 'Insulin', 'Amylase', 'Glucose'], 0, 'Collagen is structural; insulin is a hormone; amylase is an enzyme; glucose is not a protein.') })
    ]
  },
  {
    id: 'c5-gene-trait', cp: 'cp5', title: 'From gene to characteristic', env: 'protein', view: 'enzyme', scale: 'molecule', length: 'full', level: 'core', spec: ['4.6.1.4', '4.6.1.6'],
    text: {
      gcse: 'Genes do not make characteristics directly. A gene codes for a protein; the protein\'s job (for example an enzyme making a pigment) helps produce the characteristic. The alleles present (the genotype) operate at a molecular level to develop characteristics that can be expressed as a phenotype. Example: an allele that codes for a working pigment enzyme gives purple flowers; an allele that codes for a faulty enzyme gives white flowers.',
      ks3: 'Genes make proteins. Proteins make characteristics, like flower colour.',
      advanced: 'Mendel\'s wrinkled peas have a faulty starch-branching enzyme: the seeds hold more sugar and water, then shrink and wrinkle as they dry.'
    },
    terms: ['genotype', 'phenotype'],
    misconceptions: ['M16'],
    options: { pStage: 3, labels: true },
    hotspots: [
      H('h-chain-trait', 'enzyme', 'Protein → characteristic', 'gene → protein → characteristic (phenotype).', { misconceptions: ['M16'], check: q('A plant has an allele that codes for a faulty pigment enzyme. Which is the most likely result?', ['Less or no pigment is made', 'The plant has no genes', 'More chromosomes are made', 'The pigment becomes an enzyme'], 0, 'The enzyme cannot make the pigment.', 'AO2') })
    ]
  },

  // ───────────────────────── CHECKPOINT 6 — inheritance
  {
    id: 'c6-terms', cp: 'cp6', title: 'The language of inheritance', env: 'garden', view: 'parents', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.1.6'],
    text: {
      gcse: 'Some characteristics are controlled by a single gene, such as pea flower colour, fur colour in mice and red-green colour blindness in humans. Each gene may have different forms called alleles. Each body cell has two alleles of each gene (one on each chromosome of a pair). A dominant allele (capital letter, P) is always expressed, even if only one copy is present. A recessive allele (small letter, p) is only expressed if two copies are present. Homozygous: two identical alleles (PP or pp). Heterozygous: two different alleles (Pp). Genotype: the alleles present. Phenotype: the characteristic shown.',
      ks3: 'Different versions of a gene are called alleles. A dominant allele shows up even with one copy. A recessive allele only shows up with two copies.',
      advanced: 'Some alleles are codominant (both expressed, e.g. the A and B blood-group alleles) — beyond GCSE.'
    },
    terms: ['allele', 'dominant', 'recessive', 'homozygous', 'heterozygous', 'genotype', 'phenotype'],
    misconceptions: ['M17'],
    controls: ['parents'],
    options: { trait: 'flower', p1: 'Pp', p2: 'Pp' },
    lab: 'termsMatch',
    hotspots: [
      H('h-parent1', 'parent1', 'Parent 1: Pp', 'Heterozygous. One dominant allele is enough, so its phenotype is purple flowers.', { check: q('A pea plant with genotype pp has…', ['white flowers: homozygous recessive', 'purple flowers: heterozygous', 'purple flowers: homozygous dominant', 'white flowers: heterozygous'], 0, 'Two recessive alleles → recessive phenotype.', 'AO2') }),
      H('h-dominant', 'parent2', 'Dominant ≠ common', 'Dominant means "expressed with one copy", not "better" or "more common". Polydactyly is dominant but rare.', { misconceptions: ['M17'] })
    ]
  },
  {
    id: 'c6-punnett', cp: 'cp6', title: 'Punnett squares', env: 'garden', view: 'punnett', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.1.6'],
    text: {
      gcse: 'Each parent passes on ONE allele of the gene in each gamete. A Punnett square shows the alleles in each parent\'s gametes along the top and side, and every possible combination in the offspring. Pp × Pp gives PP, Pp, Pp and pp: genotype ratio 1 : 2 : 1 and phenotype ratio 3 purple : 1 white. The probability that one offspring has white flowers is 1/4 (25%). The square is built from the parents\' alleles every time you change them.',
      ks3: 'A Punnett square shows which alleles the offspring could get from each parent.',
      higher: 'Higher Tier: constructing a genetic cross by Punnett square and using it to make predictions with probability is HT content. Completing and interpreting a Punnett square is for both tiers.',
      advanced: 'The square works because each gamete gets one allele with probability ½, and fertilisation is random. Each outcome box has probability ½ × ½ = ¼.'
    },
    terms: ['punnett', 'probability', 'ratio'],
    controls: ['parents'],
    options: { trait: 'flower', p1: 'Pp', p2: 'Pp' },
    lab: 'punnettBuilder',
    hotspots: [
      H('h-gametes', 'gametes', 'Gametes carry one allele', 'Pp makes P gametes and p gametes in equal numbers.', { check: q('Which gametes can a plant with genotype Rr produce?', ['R and r', 'Rr only', 'RR and rr', 'R only'], 0, 'Each gamete gets one of the two alleles.', 'AO1') }),
      H('h-tile', 'tile', 'One box = probability ¼', 'In a 2 × 2 Punnett square each box has probability 1/4.', { check: q('Tt × tt. What is the probability that an offspring is short (tt)?', ['1/2', '1/4', '3/4', '0'], 0, 'Tt gives T or t; tt gives t. Boxes: Tt, Tt, tt, tt → 2/4 = 1/2.', 'AO2') })
    ]
  },
  {
    id: 'c6-probability', cp: 'cp6', title: 'Probability is not a promise', env: 'garden', view: 'offspring', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.1.6'],
    text: {
      gcse: 'A 3 : 1 ratio is a probability, not a guarantee. Grow 4 offspring and you might get 4 purple, or 2 and 2. Grow 1000 and the ratio is usually close to 3 : 1. Each offspring is a separate event, so a family who already has three children without a condition still has the same probability for the next child. Use the probability simulator: the offspring are random, made by the same model as the Punnett square, and never adjusted to fit the expected ratio.',
      ks3: 'Ratios are what we expect on average. With only a few offspring, the numbers can be quite different.',
      advanced: 'The spread of results follows a binomial distribution; a chi-squared test checks whether a difference from the expected ratio is likely to be due to chance.'
    },
    terms: ['probability', 'ratio'],
    misconceptions: ['M19', 'M20'],
    controls: ['offspring'],
    options: { trait: 'flower', p1: 'Pp', p2: 'Pp' },
    lab: 'probabilitySim',
    hotspots: [
      H('h-bed', 'offspring', 'The offspring bed', 'Count the white flowers (they also have a ring tag). Compare with the expected 1/4.', { misconceptions: ['M20'], check: q('From Pp × Pp, 8 offspring are grown: 7 purple, 1 white. What does this show?', ['Small samples often differ from the expected 3 : 1 ratio by chance', 'The Punnett square is wrong', 'White is dominant', 'The parents were PP'], 0, 'Chance; larger samples get closer to the expected ratio.', 'AO3') }),
      H('h-indep', 'bed', 'Each event is new', 'The probability is the same for every offspring, whatever happened before.', { misconceptions: ['M19'] })
    ]
  },
  {
    id: 'c6-mendel', cp: 'cp6', title: 'Mendel\'s 705 : 224', env: 'garden', view: 'overview', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.1.6', '4.6.3.3'],
    text: {
      gcse: 'Mendel crossed true-breeding purple-flowered peas with white-flowered peas. All the first generation were purple. When he crossed these, the second generation had 705 purple and 224 white: 705 ÷ 224 ≈ 3.15, close to 3 : 1. In modern terms: PP × pp → all Pp; Pp × Pp → 3 : 1. Try it: set the parents to PP and pp, then cross two of the offspring.',
      ks3: 'Mendel grew thousands of pea plants and counted them. He found patterns like 3 purple to 1 white.',
      advanced: 'Mendel\'s results for seven characters were so close to 3 : 1 that some statisticians have suggested he (or an assistant) stopped counting when results looked right; the debate continues.'
    },
    terms: ['ratio'],
    controls: ['parents', 'offspring'],
    options: { trait: 'flower', p1: 'PP', p2: 'pp' },
    lab: 'mendelRatio',
    hotspots: [
      H('h-705', 'punnett', '705 purple, 224 white', 'Ratio = 705 ÷ 224 = 3.15 : 1.', { check: q('Mendel counted 705 purple and 224 white. What fraction were white?', ['about 1/4', 'about 1/3', 'about 1/2', 'about 3/4'], 0, '224 ÷ 929 = 0.24 ≈ 1/4.', 'AO2') })
    ]
  },
  {
    id: 'c6-many-genes', cp: 'cp6', title: 'Most characteristics: many genes', env: 'garden', view: 'overview', scale: 'organism', length: 'full', level: 'core', spec: ['4.6.1.6'],
    text: {
      gcse: 'Single-gene characteristics are the exception. Most characteristics are a result of multiple genes interacting, rather than a single gene: human height, skin colour and eye colour are affected by many genes (and often by the environment too). That is why they show continuous variation, not neat ratios.',
      ks3: 'Most features, like height, are controlled by many genes working together.',
      advanced: 'Human height is influenced by thousands of genetic variants, each with a tiny effect.'
    },
    terms: ['continuousVariation'],
    misconceptions: ['M21'],
    hotspots: [
      H('h-many', 'parent1', 'Pea height is a simplification', 'Mendel\'s tall/short peas were controlled by one gene, but in most plants height depends on many genes and the environment.', { misconceptions: ['M21'], check: q('Which human characteristic is controlled by a single gene, according to the specification?', ['Red-green colour blindness', 'Height', 'Intelligence', 'Skin colour'], 0, 'The specification gives red-green colour blindness and fur colour in mice as single-gene examples.') })
    ]
  },

  // ───────────────────────── CHECKPOINT 7 — disorders, sex and variation
  {
    id: 'c7-cf', cp: 'cp7', title: 'Cystic fibrosis: a recessive disorder', env: 'clinic', view: 'cf', scale: 'cell', length: 'express', level: 'core', spec: ['4.6.1.7'],
    text: {
      gcse: 'Cystic fibrosis (CF) is a disorder of cell membranes caused by a recessive allele. A person must inherit two copies (ff) to have CF. A person with one copy (Ff) does not have CF but is a carrier and can pass the allele on. In the model, the allele F codes for a working channel protein in the membrane of cells lining the airways. The faulty allele codes for a protein that does not work in the membrane, so the mucus becomes thick and sticky, blocking airways and the pancreas.',
      ks3: 'Cystic fibrosis is passed on by a recessive allele. You need two copies to have it. It makes mucus thick and sticky.',
      advanced: 'The CFTR protein is a chloride channel. The most common faulty allele (ΔF508) deletes one amino acid, so the protein misfolds and is broken down before it reaches the membrane.'
    },
    terms: ['cysticFibrosis', 'carrier', 'recessive'],
    misconceptions: ['M18'],
    controls: ['cf'],
    options: { cf: 'ff' },
    lab: 'cfCross',
    hotspots: [
      H('h-mucus', 'mucus', 'Thick mucus', 'With no working channels, the mucus is thick and sticky: it is hard to clear from the lungs, and it blocks ducts in the pancreas.', { check: q('Two carriers (Ff × Ff) have a child. What is the probability that the child has cystic fibrosis?', ['1/4', '1/2', '3/4', '0'], 0, 'Only ff (1 box of 4) has CF.', 'AO2') }),
      H('h-channel', 'channel', 'The channel protein', 'Switch between FF, Ff and ff. A carrier (Ff) makes enough working protein.', { misconceptions: ['M18'], check: q('Why does a carrier of cystic fibrosis not have the disorder?', ['One dominant allele produces enough working protein', 'Carriers have no CF allele', 'The recessive allele is destroyed', 'Carriers have three alleles'], 0, 'One working allele is enough.', 'AO2') })
    ]
  },
  {
    id: 'c7-poly', cp: 'cp7', title: 'Polydactyly: a dominant disorder', env: 'clinic', view: 'hand', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.1.7'],
    text: {
      gcse: 'Polydactyly (having extra fingers or toes) is caused by a dominant allele. Only one copy is needed, so a person with polydactyly has at least one parent with it (unless a new mutation occurred). Dd × dd gives a probability of 1/2 that each child has polydactyly. The condition is not usually harmful; an extra digit may be removed.',
      ks3: 'Polydactyly means extra fingers or toes. It is caused by a dominant allele, so one copy is enough.',
      advanced: 'Polydactyly can be caused by several different genes; the dominant form is a common simple example.'
    },
    terms: ['polydactyly', 'dominant'],
    controls: ['poly'],
    options: { poly: true },
    hotspots: [
      H('h-extra', 'extra', 'An extra digit', 'Genotype Dd (or DD).', { check: q('A man with polydactyly (Dd) and a woman without (dd) have a child. Probability of polydactyly?', ['1/2', '1/4', '3/4', '1'], 0, 'Dd × dd: Dd, Dd, dd, dd → 1/2.', 'AO2') })
    ]
  },
  {
    id: 'c7-family', cp: 'cp7', title: 'Reading family trees', env: 'clinic', view: 'cf', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.1.6', '4.6.1.7'],
    text: {
      gcse: 'A family tree (pedigree) shows how a characteristic is inherited. Circles are females, squares males; shaded shapes are affected. Clue for a recessive disorder: two unaffected parents have an affected child, so both parents must be carriers. Clue for a dominant disorder: an affected child always has at least one affected parent. Open the family tree activity: it checks every possible genotype for every person, so it can tell you when a genotype is certain and when there are two possibilities.',
      ks3: 'A family tree shows who has a condition. It can show if a condition is passed on by a dominant or recessive allele.',
      advanced: 'The pedigree solver enumerates all genotype assignments consistent with Mendelian transmission (assuming no new mutations).'
    },
    terms: ['pedigree', 'carrier'],
    lab: 'pedigree',
    hotspots: [
      H('h-ped', 'cell', 'Two unaffected parents, one affected child', 'For CF, both parents must be Ff.', { check: q('Two parents without a condition have a child with it. What does this suggest?', ['The condition is caused by a recessive allele and both parents are carriers', 'The condition is dominant', 'The child caught it', 'One parent is homozygous dominant'], 0, 'Only a recessive allele can be hidden in both parents.', 'AO3') })
    ]
  },
  {
    id: 'c7-screening', cp: 'cp7', title: 'Embryo screening: should we?', env: 'clinic', view: 'screening', scale: 'cell', length: 'core', level: 'core', spec: ['4.6.1.7'],
    text: {
      gcse: 'Human embryos can be screened for the alleles that cause these and other genetic disorders. In IVF, one cell is removed from an early embryo and its DNA is tested; an embryo without the disorder can be chosen for transfer. There are economic, social and ethical issues. For: it reduces suffering; it can save the cost of lifelong treatment; parents can make informed choices. Against: it is expensive; embryos with the allele are destroyed; some fear it could lead to choosing other characteristics ("designer babies"); some people with the condition feel it says their lives are less valuable; tests can give false results. You will be asked to make an informed judgement, not to give one "right" answer.',
      ks3: 'Doctors can test embryos for some genetic disorders. People disagree about whether this is right.',
      advanced: 'In the UK, preimplantation genetic testing is regulated by the HFEA, which licenses which conditions may be tested for.'
    },
    terms: ['screening', 'ethics'],
    lab: 'screeningDebate',
    hotspots: [
      H('h-cell-test', 'removed', 'One cell tested', 'The remaining cells can still develop normally.', { check: q('Which of these is an ETHICAL issue about embryo screening?', ['Embryos with the faulty allele are destroyed', 'The test costs money', 'Screening needs a laboratory', 'Embryos are small'], 0, 'Destroying embryos is an ethical issue; cost is economic.', 'AO3') }),
      H('h-dish', 'dish', 'Economic issues', 'Screening and IVF are expensive; lifelong treatment for a disorder is also expensive.', { check: q('Which is an ECONOMIC argument for screening?', ['It may cost less than lifelong treatment', 'It reduces suffering', 'It is against some religious beliefs', 'It could lead to designer babies'], 0, 'Cost comparisons are economic arguments.', 'AO3') })
    ]
  },
  {
    id: 'c7-sex', cp: 'cp7', title: 'XX or XY: sex determination', env: 'clinic', view: 'sex', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.1.8'],
    text: {
      gcse: 'Ordinary human body cells contain 23 pairs of chromosomes: 22 pairs control characteristics only, and one pair carries the genes that determine sex. In females the sex chromosomes are the same (XX); in males they are different (XY). Every egg carries an X. Half the sperm carry an X and half a Y. So the sperm decides the sex of the baby, and the probability of a boy (or a girl) at each birth is 1/2, a 1 : 1 ratio.',
      ks3: 'Girls have XX chromosomes and boys have XY. The sperm decides whether a baby is a boy or girl.',
      advanced: 'A gene on the Y chromosome, SRY, switches on testis development. The Y is much smaller than the X and carries few genes.'
    },
    terms: ['sexChromosomes'],
    misconceptions: ['M22'],
    lab: 'sexCross',
    hotspots: [
      H('h-mother', 'mother', 'Mother: XX', 'All eggs carry an X chromosome.', { misconceptions: ['M22'] }),
      H('h-father', 'father', 'Father: XY', 'Sperm carry X or Y, in equal numbers.', { misconceptions: ['M22'], check: q('Which parent\'s gamete decides the sex of a baby?', ['The father\'s (sperm carries X or Y)', 'The mother\'s', 'Both equally', 'Neither: it is decided in the uterus'], 0, 'Eggs always carry X.', 'AO2') }),
      H('h-board', 'board', '1 : 1', 'XX × XY → XX, XX, XY, XY: half girls, half boys (on average).', { check: q('A couple have three girls. What is the probability that their next child is a boy?', ['1/2', '1/4', '3/4', '1'], 0, 'Each birth is independent: 1/2.', 'AO2') })
    ]
  },
  {
    id: 'c7-variation', cp: 'cp7', title: 'Variation: genes, environment or both', env: 'variation', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.2.1'],
    text: {
      gcse: 'Differences in the characteristics of individuals in a population are called variation. Variation may be due to differences in the genes inherited (genetic causes), the conditions in which they developed (environmental causes), or a combination of both. Look at the three beds. The clones in sun and in shade are genetically identical, so any difference between those beds is caused by the environment. The seedlings in sun are genetically different, so they vary more even in the same conditions. The genome and its interaction with the environment influence the development of the phenotype.',
      ks3: 'Living things vary because of their genes, their surroundings or both.',
      advanced: 'Heritability estimates how much of the variation in a population is due to genetic differences; it depends on the population and environment studied.'
    },
    terms: ['variation', 'continuousVariation', 'discontinuousVariation'],
    misconceptions: ['M29'],
    controls: ['variationShow'],
    options: { show: 'seedsSun' },
    lab: 'variationChart',
    hotspots: [
      H('h-clones', 'clonesSun', 'Clones in sun', 'Mean about 24 cm, narrow spread.', { check: q('The clones in sun are taller than the identical clones in shade. What causes the difference?', ['The environment (light)', 'Their genes', 'Mutations', 'Meiosis'], 0, 'They are genetically identical.', 'AO3') }),
      H('h-seedlings', 'seedsSun', 'Seedlings in sun', 'Similar mean but a much wider spread: genetic variation.', { check: q('Why do the seedlings vary more than the clones in the same conditions?', ['They are genetically different', 'They had more light', 'They are older', 'They are clones'], 0, 'Seedlings come from sexual reproduction.', 'AO3') }),
      H('h-chart', 'chart', 'Continuous variation', 'Height varies over a range: a histogram shows it. Discontinuous variation falls into categories (e.g. blood group).', { level: 'support' })
    ]
  },
  {
    id: 'c7-mutation-variants', cp: 'cp7', title: 'Where do new alleles come from?', env: 'variation', view: 'beds', scale: 'organism', length: 'full', level: 'core', spec: ['4.6.2.1'],
    text: {
      gcse: 'There is usually extensive genetic variation within a population of a species. All variants arise from mutations. Most have no effect on the phenotype, some influence the phenotype and very few determine the phenotype. Mutations occur continuously. Very rarely a mutation leads to a new phenotype; if it is suited to an environmental change it can lead to a relatively rapid change in the species. (Natural selection and evolution are explored in the Evolution Expedition.)',
      ks3: 'New versions of genes come from mutations. Most mutations make no difference.',
      advanced: 'Each human is born with roughly 50–100 new mutations not present in either parent.'
    },
    terms: ['mutation', 'variant'],
    misconceptions: ['M23', 'M24'],
    hotspots: [
      H('h-variants', 'seedsSun', 'Most variants: no effect', 'Most variants have no effect on the phenotype.', { misconceptions: ['M23'], check: q('According to the specification, all genetic variants arise from…', ['mutations', 'the environment', 'selective breeding', 'meiosis'], 0, 'Meiosis shuffles existing alleles; new alleles come from mutations.') })
    ]
  },

  // ───────────────────────── CHECKPOINT 8 — mutation
  {
    id: 'c8-lab', cp: 'cp8', title: 'Welcome to the mutation lab', env: 'mutation', view: 'overview', scale: 'molecule', length: 'express', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'A mutation is a change in the DNA base sequence. The lab shows the same 42-base model gene as Checkpoints 2 and 5, the chain of amino acids it codes for, and the enzyme the chain folds into. Change one base and every part updates from the same calculation. Mutations occur continuously. Most do not alter the protein, or only alter it slightly so that its appearance or function is not changed.',
      ks3: 'A mutation is a change in DNA. Most mutations make no difference to the protein.',
      higher: 'Higher Tier: how changes in DNA structure affect the protein is HT content.',
      advanced: 'The lab names mutations as substitution, insertion and deletion (beyond GCSE terms).'
    },
    terms: ['mutation'],
    misconceptions: ['M23'],
    controls: ['mutate'],
    options: { seq: null },
    lab: 'mutationLab',
    hotspots: [
      H('h-mgene', 'gene', 'The model gene', 'Click a base in the activity to change it. The red mark shows the changed base.', { level: 'higher', sep: true }),
      H('h-mchain', 'chain', 'Amino acids', 'A red ring marks any amino acid that changes.', { level: 'higher', sep: true })
    ]
  },
  {
    id: 'c8-substitution', cp: 'cp8', title: 'One base swapped', env: 'mutation', view: 'overview', scale: 'molecule', length: 'express', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'A substitution swaps one base for another. Because most amino acids have several triplets, a substitution may not change the amino acid at all (a silent change: the protein is identical). It may change one amino acid: if that amino acid is away from the active site and similar, the enzyme may work almost normally; if it lines the active site, the shape changes and the substrate no longer fits. A few substitutions create a stop triplet, so the chain is cut short and cannot fold correctly.',
      ks3: 'Changing one letter of DNA may change one amino acid — or none at all.',
      higher: 'Higher Tier: a few mutations code for an altered protein with a different shape. An enzyme may no longer fit the substrate binding site, or a structural protein may lose its strength.',
      advanced: 'Silent, missense and nonsense are the names for these three outcomes (beyond GCSE).'
    },
    terms: ['mutation', 'activeSite'],
    misconceptions: ['M23'],
    controls: ['mutate'],
    options: { seq: 'ATGGCTAAAGGCTTCCGTGAATGGCTGTCTGGTCGCGACTAA' },
    lab: 'mutationLab',
    hotspots: [
      H('h-site', 'activeSite', 'Active site changed', 'CAT → CGT changes His6 to Arg: His6 lines the active site in the model, so the substrate no longer fits.', { level: 'higher', sep: true, check: q('A mutation changes one amino acid in the active site of an enzyme. Explain the most likely effect.', ['The active site changes shape so the substrate no longer fits; the enzyme stops working', 'The enzyme works faster', 'The DNA is destroyed', 'There is no effect, because only one amino acid changed'], 0, 'Shape of the active site determines fit.', 'AO2') }),
      H('h-substrate', 'substrate', 'Substrate', 'When the active site keeps its shape, the substrate fits.', { level: 'higher', sep: true })
    ]
  },
  {
    id: 'c8-frameshift', cp: 'cp8', title: 'Adding or removing a base', env: 'mutation', view: 'overview', scale: 'molecule', length: 'core', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'AQA suggests modelling insertions and deletions to illustrate mutations. Insert or delete one base and every triplet after the change is read differently. The amino acids coded before the change are unaffected; after it, they change, and an early stop signal is often reached. The protein usually cannot fold into its working shape. Inserting or deleting three bases adds or removes one whole amino acid.',
      higher: 'Higher Tier (Separate Biology): mutations; this is the AQA modelling activity for insertions and deletions.',
      ks3: 'Adding or removing one letter changes how all the next letters are read.',
      advanced: 'A one-base insertion or deletion is called a frameshift, because the reading frame from the start codon shifts. Frameshift and in-frame deletions both occur in cystic fibrosis alleles; ΔF508 is an in-frame deletion of three bases.'
    },
    terms: ['mutation'],
    controls: ['mutate'],
    options: { seq: 'ATGGCTAAAGCTTCCATGAATGGCTGTCTGGTCGCGACTAA' },
    lab: 'mutationLab',
    hotspots: [
      H('h-frame', 'triplet', 'Read in threes', 'The bases are read from the start of the gene in groups of three, with no gaps.', { level: 'higher', sep: true, check: q('One base is deleted near the start of a gene. Which amino acids are likely to change?', ['All of those coded after the deletion', 'Only the first', 'Only the last', 'None'], 0, 'Every triplet after it shifts.', 'AO2') })
    ]
  },
  {
    id: 'c8-noncoding', cp: 'cp8', title: 'Switches in non-coding DNA', env: 'dna', view: 'gene', scale: 'molecule', length: 'core', level: 'higher', sep: true, spec: ['4.6.1.5'],
    text: {
      gcse: 'Not all parts of DNA code for proteins. Non-coding parts of DNA can switch genes on and off, so variations in these areas may affect how genes are expressed: a protein may be made in a different amount, or in a different place or time, even though the protein itself is unchanged. On the model, the bases either side of the gold gene are non-coding DNA.',
      ks3: 'Some DNA does not code for proteins. Some of it works like a switch that turns genes on or off.',
      higher: 'Higher Tier: genetic variants in coding DNA may alter the activity of a protein; variants in non-coding DNA may alter how genes are expressed.',
      advanced: 'Promoters and enhancers are non-coding regulatory sequences. A variant in an enhancer near the lactase gene keeps lactase switched on into adulthood in many people.'
    },
    terms: ['nonCodingDNA', 'geneExpression'],
    misconceptions: ['M25'],
    options: { gene: true, spin: false },
    hotspots: [
      H('h-switch', 'gene', 'On or off', 'A variant just outside the gene does not change the protein but can change how much of it is made.', { level: 'higher', sep: true, misconceptions: ['M25'], check: q('A variant is found in non-coding DNA next to a gene. What is the most likely effect?', ['It changes how much the gene is expressed (switched on or off)', 'It changes the amino-acid sequence of the protein', 'It has no possible effect', 'It changes the number of chromosomes'], 0, 'Non-coding DNA can switch genes on and off.', 'AO2') })
    ]
  },

  // ───────────────────────── CHECKPOINT 9 — biotechnology and history
  {
    id: 'c9-breeding', cp: 'cp9', title: 'Selective breeding', env: 'breeding', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: ['4.6.2.3'],
    text: {
      gcse: 'Selective breeding (artificial selection) is the process by which humans breed plants and animals for particular genetic characteristics. Humans have done it for thousands of years, since crops were bred from wild plants and animals were domesticated. Steps: choose parents with the desired characteristic from a mixed population; breed them together; choose the best offspring and breed them; repeat over many generations until all the offspring show the characteristic. Examples: disease resistance in crops; animals that produce more meat or milk; dogs with a gentle nature; large or unusual flowers. Press Breed and watch the mean rise.',
      ks3: 'Farmers choose the best plants or animals to breed. Over many generations the offspring get better at what the farmer wants.',
      advanced: 'The response to selection R = h²S (breeder\'s equation): the rise in the mean depends on the heritability and on how much better the chosen parents are than average.'
    },
    terms: ['selectiveBreeding'],
    misconceptions: ['M26'],
    controls: ['breed'],
    options: { scenario: 'wheat', reset: true },
    lab: 'breedingSim',
    hotspots: [
      H('h-chosen', 'chosen', 'Chosen parents', 'The 20 highest-value plants (ringed) are bred each generation.', { check: q('What is the correct order for selective breeding?', ['choose parents with the characteristic → breed them → choose the best offspring → repeat over many generations', 'breed any parents → test the offspring → stop', 'insert a gene → grow plants → select', 'clone the best plant → plant clones'], 0, 'Selection is repeated over many generations.') }),
      H('h-gen', 'plant', 'No new alleles', 'Selection makes existing desirable alleles more common; it does not create new ones.', { misconceptions: ['M26'] })
    ]
  },
  {
    id: 'c9-inbreeding', cp: 'cp9', title: 'The risks of inbreeding', env: 'breeding', view: 'close', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.2.3'],
    text: {
      gcse: 'Selective breeding can lead to inbreeding, where some breeds are particularly prone to disease or inherited defects. Breeding from a few closely related parents reduces genetic variation (the diversity readout falls) and makes it more likely that offspring inherit two copies of a harmful recessive allele (red markers). A population with little variation may also be unable to cope with a new disease or a change in the environment. Some people also object to selective breeding on ethical grounds, for example when it causes animals pain or breathing problems.',
      ks3: 'Breeding closely related animals can cause health problems and less variety.',
      advanced: 'Pedigree dogs illustrate this: brachycephalic (flat-faced) breeds often have breathing problems.'
    },
    terms: ['inbreeding'],
    controls: ['breed'],
    options: { scenario: 'wheat', reset: true },
    lab: 'breedingSim',
    hotspots: [
      H('h-harmful', 'harmful', 'Harmful alleles show up', 'Red markers: individuals with two copies of a harmful recessive allele.', { check: q('Why does inbreeding increase the risk of inherited disorders?', ['Offspring are more likely to inherit two copies of the same harmful recessive allele', 'It creates new mutations', 'Inbred animals have more chromosomes', 'It stops meiosis'], 0, 'Related parents are more likely to carry the same recessive alleles.', 'AO2') })
    ]
  },
  {
    id: 'c9-ge', cp: 'cp9', title: 'Genetic engineering', env: 'biotech', view: 'overview', scale: 'molecule', length: 'express', level: 'core', spec: ['4.6.2.4'],
    text: {
      gcse: 'Genetic engineering is a process which involves modifying the genome of an organism by introducing a gene from another organism to give a desired characteristic. Plant crops have been genetically engineered to be resistant to diseases or to produce bigger, better fruits. Bacterial cells have been genetically engineered to produce useful substances such as human insulin to treat diabetes. Modern medical research is exploring the possibility of genetic modification to overcome some inherited disorders (gene therapy).',
      ks3: 'Genetic engineering moves a gene from one organism into another, so it gets a useful feature.',
      advanced: 'CRISPR-Cas9 now allows genes to be edited in place, rather than added.'
    },
    terms: ['geneticEngineering', 'gm'],
    misconceptions: ['M26', 'M28'],
    controls: ['geStep'],
    options: { step: 0 },
    hotspots: [
      H('h-insulin', 'insulin', 'Human insulin from bacteria', 'Bacteria carrying the human insulin gene make human insulin, used to treat type 1 diabetes.', { check: q('Why are bacteria used to make human insulin?', ['They reproduce quickly and can be given the human insulin gene', 'They naturally make human insulin', 'They have a nucleus', 'They are multicellular'], 0, 'Fast reproduction → large amounts; every copy has the gene.', 'AO2') })
    ]
  },
  {
    id: 'c9-ge-steps', cp: 'cp9', title: 'How genetic engineering is done', env: 'biotech', view: 'cutGene', scale: 'molecule', length: 'express', level: 'higher', spec: ['4.6.2.4'],
    text: {
      gcse: 'Enzymes are used to isolate the required gene. The gene is inserted into a vector, which is usually a bacterial plasmid (a small ring of DNA) or a virus. The vector is used to insert the gene into the required cells. Genes are transferred to the cells of animals, plants or microorganisms at an early stage in their development so that they develop with the desired characteristics. Step through the seven stations.',
      ks3: 'Enzymes cut out a gene and join it into a small ring of DNA. The ring is put into a bacterium, which then makes the protein.',
      higher: 'Higher Tier: the main steps of genetic engineering are HT content. The specification just says "enzymes": you do not need the names of particular enzymes.',
      advanced: 'A restriction enzyme cuts DNA at a specific base sequence, leaving short single-stranded "sticky ends"; the same enzyme cuts open the plasmid so the sticky ends match, and the enzyme ligase joins the gene in (recombinant DNA). Human genes contain introns that bacteria cannot remove, so the inserted insulin gene is made from a copy without introns (cDNA, made using reverse transcriptase). Marker genes (e.g. antibiotic resistance) identify bacteria that took up the plasmid.'
    },
    terms: ['plasmid', 'vector'],
    controls: ['geStep'],
    options: { step: 1 },
    lab: 'geSequence',
    hotspots: [
      H('h-enzyme', 'enzyme', 'Enzymes isolate the gene', 'Enzymes cut the required gene out of the DNA, and cut open the vector so the gene can be inserted.', { level: 'higher', check: q('What are enzymes used for in genetic engineering?', ['To isolate the required gene and insert it into a vector', 'To make the bacteria reproduce', 'To copy every gene in the genome', 'To kill the bacterial cells'], 0, 'Enzymes isolate (cut out) the gene; the gene is then inserted into a vector.') }),
      H('h-plasmid', 'plasmid', 'Plasmid: the vector', 'A small ring of DNA from a bacterium, used to carry the gene in.', { level: 'higher', check: q('In genetic engineering, a vector is…', ['something used to carry the gene into the cell, e.g. a plasmid or a virus', 'the gene itself', 'the enzyme that cuts DNA', 'the protein made'], 0, 'Vector: plasmid or virus.') }),
      H('h-ligase', 'ligase', 'Restriction enzymes and ligase (beyond GCSE)', 'A restriction enzyme leaves sticky ends; ligase joins the gene into the plasmid backbone: recombinant DNA.', { level: 'beyond', check: q('Why is the same restriction enzyme used to cut the gene and the plasmid?', ['So the sticky ends match and can join', 'Because only one enzyme exists', 'To destroy the plasmid', 'To copy the gene'], 0, 'Matching (complementary) sticky ends pair up.', 'AO2') }),
      H('h-early', 'crop', 'At an early stage', 'Genes are put into cells at an early stage of development, so every cell of the organism develops with the gene.', { level: 'higher' })
    ]
  },
  {
    id: 'c9-gm-crops', cp: 'cp9', title: 'GM crops: benefits and concerns', env: 'biotech', view: 'crop', scale: 'organism', length: 'core', level: 'core', spec: ['4.6.2.4'],
    text: {
      gcse: 'Crops that have had their genes modified are called genetically modified (GM) crops. Examples include crops resistant to insect attack or to herbicides; GM crops generally show increased yields. Concerns include the possible effect on populations of wild flowers and insects, and that some people feel the effects of eating GM crops on human health have not been fully explored. Some people object to genetic engineering on ethical or religious grounds.',
      ks3: 'GM crops can resist pests and give bigger harvests. Some people worry about effects on wildlife and health.',
      advanced: 'Golden rice is engineered to make beta-carotene in the grain, to reduce vitamin A deficiency.'
    },
    terms: ['gm'],
    lab: 'gmDebate',
    controls: ['geStep'],
    options: { step: 6 },
    hotspots: [
      H('h-gm-crop', 'crop', 'Pest-resistant maize (model)', 'Plants make a protein toxic to particular insect pests, so less insecticide is needed.', { check: q('Which is a CONCERN about GM crops given in the specification?', ['Effects on populations of wild flowers and insects', 'They always have lower yields', 'They cannot be eaten', 'They have no genes'], 0, 'Wildlife and long-term health effects.', 'AO1') }),
      H('h-pest', 'pest', 'Insect pest', 'Fewer pests eat the crop, so yields increase.')
    ]
  },
  {
    id: 'c9-cloning-plants', cp: 'cp9', title: 'Cloning plants', env: 'cloning', view: 'tissue', scale: 'organism', length: 'core', level: 'core', sep: true, spec: ['4.6.2.5'],
    text: {
      gcse: 'Cuttings: an older but simple method used by gardeners to produce many identical new plants from a parent plant. Tissue culture: using small groups of cells from part of a plant to grow identical new plant clones, on a jelly (agar) with nutrients and plant hormones, in sterile conditions. Tissue culture is important for preserving rare plant species, and commercially in nurseries.',
      ks3: 'Gardeners take cuttings to make copies of a plant. Scientists can grow many copies from just a few cells.',
      advanced: 'Plant cells can be totipotent: a single cell can regrow a whole plant. This is why plant cloning is much easier than animal cloning.'
    },
    terms: ['clone', 'tissueCulture'],
    lab: 'cloningSequence',
    hotspots: [
      H('h-agar', 'agar', 'Agar with nutrients and hormones', 'Sterile conditions stop microorganisms growing.', { sep: true, check: q('Give one reason tissue culture is used.', ['To preserve rare plant species', 'To make plants with new alleles', 'To increase variation', 'To make GM crops'], 0, 'Rare species and nurseries.') }),
      H('h-cutting', 'cutting', 'Cuttings', 'A shoot is cut, often dipped in rooting hormone, and grows roots.', { sep: true })
    ]
  },
  {
    id: 'c9-cloning-animals', cp: 'cp9', title: 'Cloning animals', env: 'cloning', view: 'adult', scale: 'cell', length: 'core', level: 'core', sep: true, spec: ['4.6.2.5'],
    text: {
      gcse: 'Embryo transplants: splitting apart cells from a developing animal embryo before they become specialised, then transplanting the identical embryos into host mothers. Adult cell cloning: the nucleus is removed from an unfertilised egg cell; the nucleus from an adult body cell, such as a skin cell, is inserted into the egg cell; an electric shock stimulates the egg cell to divide to form an embryo; these embryo cells contain the same genetic information as the adult skin cell; when the embryo has developed into a ball of cells, it is inserted into the womb of an adult female to continue its development. Use the stepper to follow each stage. Dolly the sheep (1996) was the first mammal cloned from an adult cell.',
      ks3: 'An adult cell\'s nucleus can be put into an egg with no nucleus. The egg grows into a copy (clone) of the adult.',
      advanced: 'This is somatic cell nuclear transfer (SCNT). Success rates are low; Dolly was the only lamb from 277 attempts.'
    },
    terms: ['clone', 'embryoTransplant', 'adultCellCloning'],
    misconceptions: ['M27'],
    controls: ['acc'],
    options: { acc: 0 },
    lab: 'cloningSequence',
    hotspots: [
      H('h-bodycell', 'bodyCell', 'Adult body cell', 'Its nucleus contains the genes the clone will have.', { sep: true, misconceptions: ['M27'], check: q('A clone made by adult cell cloning is genetically identical to…', ['the animal that gave the body cell', 'the egg donor', 'the host mother', 'both parents'], 0, 'The genes come from the body-cell nucleus.', 'AO2') }),
      H('h-shock', 'shock', 'Electric shock', 'Stimulates the egg cell to start dividing.', { sep: true }),
      H('h-split', 'split', 'Embryo transplants', 'Each split embryo develops into an identical animal.', { sep: true, check: q('In embryo transplants, the offspring are genetically identical to…', ['each other', 'the host mothers', 'only the father', 'nothing'], 0, 'They come from one embryo; they are not identical to their parents.', 'AO2') })
    ]
  },
  {
    id: 'c9-history', cp: 'cp9', title: 'How genetics was discovered', env: 'gallery', view: 'overview', scale: 'organism', length: 'core', level: 'core', sep: true, spec: ['4.6.3.3'],
    text: {
      gcse: 'In the mid-19th century, Gregor Mendel carried out breeding experiments on plants. He observed that inherited characteristics are determined by "units" that are passed on to descendants unchanged. In the late 19th century, behaviour of chromosomes during cell division was observed. In the early 20th century it was observed that chromosomes and Mendel\'s "units" behaved in similar ways, so the units, now called genes, were located on chromosomes. In the mid-20th century the structure of DNA was determined and the mechanism of gene function worked out. Scientists build on each other\'s work: Mendel\'s ideas were not widely accepted until after his death, partly because nobody yet knew about chromosomes or genes.',
      ks3: 'Mendel discovered patterns of inheritance using peas. Later scientists found genes on chromosomes and worked out the structure of DNA.',
      advanced: 'Mendel\'s 1866 paper was rediscovered in 1900 by de Vries, Correns and von Tschermak. Rosalind Franklin\'s X-ray image "Photograph 51" (taken with Raymond Gosling) was key evidence for the double helix.'
    },
    terms: ['gene'],
    lab: 'historyTimeline',
    hotspots: [
      H('h-mendel', 'mendel', 'Mendel\'s peas', 'He bred and counted thousands of plants, and noticed ratios such as 3 : 1.', { sep: true, check: q('Why were Mendel\'s ideas not accepted in his lifetime?', ['Chromosomes and genes had not been discovered, so there was no mechanism', 'He had no evidence', 'He worked on animals', 'Everyone already knew'], 0, 'Without a known mechanism, his "units" were not understood.', 'AO3') }),
      H('h-chromosomes-seen', 'chromosomesSeen', 'Late 1800s', 'Improved microscopes and stains let scientists see chromosomes in dividing cells.', { sep: true }),
      H('h-xray', 'xray', 'DNA structure, 1953', 'X-ray evidence (Franklin and Wilkins\' groups) and model building (Watson and Crick) gave the double helix.', { sep: true, check: q('Which best describes how the structure of DNA was worked out?', ['Several scientists\' work was combined: X-ray evidence and model building', 'One scientist worked alone', 'It was seen directly with a light microscope', 'Mendel worked it out from peas'], 0, 'Collaboration and sharing evidence.', 'AO1') })
    ]
  },
  {
    id: 'c9-debrief', cp: 'cp9', title: 'Expedition debrief', env: 'genome', view: 'overview', scale: 'organism', length: 'express', level: 'core', spec: [],
    text: {
      gcse: 'You have followed the code of life from the body to a single nucleotide: genes are sections of DNA; triplets code for amino acids; meiosis shuffles and halves the chromosomes; fertilisation restores them; alleles follow the probabilities of the Punnett square; mutations create new variants; and humans now select, engineer and clone genes. Complete the exam practice and collect your certificate.',
      ks3: 'You have explored DNA, genes, chromosomes and inheritance. Try the exam practice and collect your certificate!'
    },
    terms: [],
    lab: 'journal',
    hotspots: [
      H('h-cert', 'cell', 'Certificate', 'Open your field journal to see badges and print your certificate.', { lab: 'journal' })
    ]
  }
];

/**
 * V1.1 principal labels: the 3–5 scene labels (labelKey) that explain each stop's one objective. Everything else is
 * hidden until the pupil chooses "All labels", opens an inspector, or picks Advanced Exploration (labels of tier 'adv').
 * Readouts that are part of the specimen (Punnett entries, status lines) are always shown and are not counted here.
 */
export const STOP_LABELS = {
  'c1-arrival': ['journey', 'body', 'cell', 'cell-nucleus', 'nucleus', 'chromatin', 'chromosome', 'dna', 'gene'],
  'c1-nucleus': ['nucleus', 'chromatin', 'envelope', 'nuc-model', 'condense', 'nucleolus'],
  'c1-karyotype': ['karyotype', 'sex', 'pair'],
  'c1-packaging': ['pack-title', 'chromosome', 'fibre', 'dna', 'wound', 'histone'],
  'c1-genome': ['body', 'cell', 'nucleus', 'chromosome', 'dna'],
  'c2-helix': ['helix', 'backbone', 'bases', 'nucleotide', 'gene', 'ends', 'grooves'],
  'c2-nucleotide': ['n-title', 'n-phosphate', 'n-sugar', 'n-base'],
  'c2-pairing': ['pairs', 'bases', 'backbone', 'ends'],
  'c2-gene': ['gene', 'helix', 'backbone'],
  'c8-noncoding': ['gene', 'noncoding', 'helix'],
  'c5-code': ['gene', 'triplet', 'aa', 'nucleus-t'],
  'c5-synthesis': ['template', 'ribosome', 'carrier', 'chain', 'nucleus-t', 'cyto-t'],
  'c5-folding': ['enzyme', 'hormone', 'collagen', 'fold-note'],
  'c5-gene-trait': ['enzyme', 'fold-note'],
  // meiosis: allele letters, cell counts and gamete readouts are part of the specimen (data labels)
  'c3-why': [], 'c3-divisions': [], 'c3-assortment': [], 'c3-crossing': [], 'c3-compare': [],
  // garden: parents, Punnett entries and offspring counts are data labels
  'c6-terms': [], 'c6-punnett': [], 'c6-probability': [], 'c6-mendel': [], 'c6-many-genes': [],
  'c9-debrief': ['body', 'cell', 'nucleus', 'chromosome', 'dna'],
  'c9-ge': ['ge-title', 'ge-gene', 'ge-insulin', 'ge-bact'],
  'c9-ge-steps': ['ge-title', 'ge-gene', 'ge-cut', 'ge-plasmid', 'ge-recomb', 'ge-bact', 'ge-ends'],
  'c9-gm-crops': ['ge-title', 'ge-crop'],
  'c8-lab': ['*'], 'c8-substitution': ['*'], 'c8-frameshift': ['*']
};
// station scenes (reproduction, clinic, variation, breeding, cloning, gallery, debrief): each view frames one station,
// so its own labels are the principal ones ('*', nearest first, still capped at 3–5)
for (const s of STOPS) s.labels = STOP_LABELS[s.id] || ['*'];
/** Expedition length membership. */
export const LENGTH_RANK = { express: 0, core: 1, full: 2 };
export function stopsFor({ length = 'core', pathway = 'foundation' } = {}) {
  const rank = LENGTH_RANK[length] ?? 1;
  return STOPS.filter(s => (LENGTH_RANK[s.length] ?? 2) <= rank && levelVisible(s.level, pathway));
}
/** Which classification levels are shown in each pathway. */
export function levelVisible(level, pathway) {
  if (pathway === 'advanced') return true;
  if (level === 'beyond') return false;
  if (level === 'higher') return pathway === 'higher';
  return true;
}
/** Mission routes (?mission=…). Higher Tier stops are kept in a mission route whatever the pathway; they are labelled. */
export const MISSIONS = {
  chromosomes: ['c1-arrival', 'c1-nucleus', 'c1-karyotype', 'c1-packaging', 'c1-genome'],
  dna: ['c2-helix', 'c2-nucleotide', 'c2-pairing', 'c2-gene'],
  meiosis: ['c3-why', 'c3-divisions', 'c3-assortment', 'c3-crossing', 'c3-compare'],
  reproduction: ['c4-sexual', 'c4-fertilisation', 'c4-asexual', 'c4-microbes', 'c4-compare'],
  proteins: ['c5-code', 'c5-synthesis', 'c5-folding', 'c5-gene-trait'],
  inheritance: ['c6-terms', 'c6-punnett', 'c6-probability', 'c6-mendel', 'c6-many-genes', 'c7-family'],
  disorders: ['c7-cf', 'c7-poly', 'c7-family', 'c7-screening'],
  sexdetermination: ['c1-karyotype', 'c7-sex'],
  variation: ['c7-variation', 'c7-mutation-variants'],
  mutation: ['c8-lab', 'c8-substitution', 'c8-frameshift', 'c8-noncoding'],
  breeding: ['c9-breeding', 'c9-inbreeding'],
  engineering: ['c9-ge', 'c9-ge-steps', 'c9-gm-crops'],
  cloning: ['c9-cloning-plants', 'c9-cloning-animals'],
  history: ['c9-history', 'c6-mendel']
};
