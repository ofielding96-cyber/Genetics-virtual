/**
 * AQA GCSE Biology 8461: section 4.6 Inheritance, variation and evolution (4.6.1, 4.6.2.1, 4.6.2.3–4.6.2.5, 4.6.3.3),
 * with supporting points from 4.1 and 4.2.
 * Checked against the published subject content on aqa.org.uk ("GCSE Biology Specification for first teaching in
 * 2016", page dated 21 Sep 2015), read 9 Dec 2026. The specification PDF could not be downloaded in the build
 * environment, so the HT markings were taken from the web page; see docs/CURRICULUM_AUDIT.md.
 * Wording below is PARAPHRASED. Consult the specification for the exact text.
 * tier: 'both' | 'HT' | 'mixed' (the section contains some HT-only statements).
 * separate: true = Biology (8461) only, not in Combined Science Trilogy (8464). Recorded independently of tier.
 */
export const SPEC = [
  { ref: '4.1.2.1', title: 'Chromosomes (supporting)', tier: 'both', separate: false, home: 'Cellular Expedition', points: [
    'The nucleus of a cell contains chromosomes made of DNA molecules; each chromosome carries a large number of genes.',
    'In body cells the chromosomes are normally found in pairs.'] },
  { ref: '4.1.2.2', title: 'Mitosis and the cell cycle (supporting)', tier: 'both', separate: false, home: 'Cellular Expedition', points: [
    'Before a cell divides, its DNA is replicated; in mitosis one set of chromosomes goes to each end of the cell and two identical cells form. Used here only for comparison with meiosis and asexual reproduction.'] },
  { ref: '4.6.1.1', title: 'Sexual and asexual reproduction', tier: 'both', separate: false, points: [
    'Meiosis leads to non-identical cells being formed; mitosis leads to identical cells.',
    'Sexual reproduction involves the fusion of male and female gametes: sperm and egg cells in animals; pollen and egg cells in flowering plants.',
    'In sexual reproduction there is mixing of genetic information, which leads to variety in the offspring. The formation of gametes involves meiosis.',
    'Asexual reproduction involves only one parent and no fusion of gametes; there is no mixing of genetic information, so offspring are genetically identical (clones). Only mitosis is involved.'] },
  { ref: '4.6.1.2', title: 'Meiosis', tier: 'both', separate: false, points: [
    'Explain how meiosis halves the number of chromosomes in gametes and fertilisation restores the full number.',
    'When a cell divides to form gametes, copies of the genetic information are made, the cell divides twice to form four gametes each with a single set of chromosomes, and all gametes are genetically different from each other.',
    'Gametes join at fertilisation to restore the normal number of chromosomes; the new cell divides by mitosis, the number of cells increases and, as the embryo develops, cells differentiate.',
    'Knowledge of the stages of meiosis is not required.'] },
  { ref: '4.6.1.3', title: 'Advantages and disadvantages of sexual and asexual reproduction', tier: 'both', separate: true, points: [
    'Advantages of sexual reproduction: variation in the offspring; if the environment changes, variation gives a survival advantage by natural selection; humans can speed up natural selection through selective breeding to increase food production.',
    'Advantages of asexual reproduction: only one parent needed; more time- and energy-efficient as there is no need to find a mate; faster; many identical offspring when conditions are favourable.',
    'Some organisms reproduce by both methods: malarial parasites (asexually in the human host, sexually in the mosquito); many fungi (asexually by spores, sexually to give variation); many plants (sexually by seeds, asexually by runners such as strawberry plants, or bulb division such as daffodils).',
    'Knowledge of reproduction in organisms is restricted to these examples, but students should be able to explain advantages and disadvantages for any organism given appropriate information.'] },
  { ref: '4.6.1.4', title: 'DNA and the genome', tier: 'both', separate: false, points: [
    'The genetic material in the nucleus is DNA: a polymer of two strands forming a double helix, contained in chromosomes.',
    'A gene is a small section of DNA on a chromosome; each gene codes for a particular sequence of amino acids to make a specific protein.',
    'The genome of an organism is the entire genetic material of that organism. The whole human genome has now been studied.',
    'Discuss the importance of understanding the human genome, limited to: the search for genes linked to different types of disease; understanding and treatment of inherited disorders; tracing human migration patterns from the past.'] },
  { ref: '4.6.1.5', title: 'DNA structure', tier: 'mixed', separate: true, points: [
    'DNA is a polymer made from four different nucleotides. Each nucleotide is a common sugar and a phosphate group with one of four bases attached to the sugar.',
    'DNA contains four bases, A, C, G and T. A sequence of three bases is the code for a particular amino acid; the order of bases controls the order in which amino acids are assembled into a particular protein.',
    'The long strands of DNA consist of alternating sugar and phosphate sections, with one of the four bases attached to each sugar. Students interpret DNA diagrams but need not know the structures of the bases.',
    'HT only: in the complementary strands, C is always linked to G on the opposite strand, and T to A.',
    'HT only: recall a simple description of protein synthesis; explain simply how the structure of DNA affects the protein made; describe how genetic variants may influence phenotype in coding DNA (altering protein activity) and in non-coding DNA (altering how genes are expressed).',
    'HT only: proteins are synthesised on ribosomes according to a template; carrier molecules bring specific amino acids to add to the growing chain in the correct order. Students are not expected to know about mRNA or tRNA.',
    'HT only: when the chain is complete it folds into a unique shape that lets the protein do its job, as an enzyme, a hormone or a structure such as collagen.',
    'HT only: mutations occur continuously; most do not alter the protein, or only alter it slightly so its appearance or function is unchanged; a few code for an altered protein with a different shape (an enzyme may no longer fit its substrate binding site; a structural protein may lose its strength).',
    'HT only: not all parts of DNA code for proteins; non-coding parts can switch genes on and off, so variations in them may affect how genes are expressed.'] },
  { ref: '4.6.1.6', title: 'Genetic inheritance', tier: 'mixed', separate: false, points: [
    'Explain the terms gamete, chromosome, gene, allele, dominant, recessive, homozygous, heterozygous, genotype and phenotype.',
    'Some characteristics are controlled by a single gene, for example fur colour in mice and red-green colour blindness in humans; each gene may have different forms called alleles.',
    'The alleles present (the genotype) operate at a molecular level to develop characteristics expressed as a phenotype. A dominant allele is always expressed, even if only one copy is present; a recessive allele is only expressed if two copies are present.',
    'Most characteristics are a result of multiple genes interacting, rather than a single gene.',
    'Understand probability in predicting the results of a single-gene cross; use direct proportion and simple ratios; complete a Punnett square and extract and interpret information from genetic crosses and family trees.',
    'HT only: construct a genetic cross by Punnett square diagram and use it to make predictions using the theory of probability.'] },
  { ref: '4.6.1.7', title: 'Inherited disorders', tier: 'both', separate: false, points: [
    'Some disorders are caused by the inheritance of certain alleles: polydactyly (extra fingers or toes) is caused by a dominant allele; cystic fibrosis (a disorder of cell membranes) is caused by a recessive allele.',
    'Human embryos can be screened for the alleles that cause these and other genetic disorders.',
    'Make informed judgements about the economic, social and ethical issues concerning embryo screening (and gene therapy).'] },
  { ref: '4.6.1.8', title: 'Sex determination', tier: 'both', separate: false, points: [
    'Ordinary human body cells contain 23 pairs of chromosomes; 22 pairs control characteristics only, and one pair carries the genes that determine sex.',
    'In females the sex chromosomes are the same (XX); in males they are different (XY).',
    'Carry out a genetic cross to show sex inheritance; use direct proportion and simple ratios.'] },
  { ref: '4.6.2.1', title: 'Variation', tier: 'both', separate: false, points: [
    'Describe how the genome and its interaction with the environment influence the development of the phenotype.',
    'Variation in a population may be due to genetic causes, environmental causes, or a combination of genes and the environment.',
    'There is usually extensive genetic variation within a population of a species. All variants arise from mutations: most have no effect on the phenotype, some influence the phenotype and very few determine it.',
    'Mutations occur continuously. Very rarely a mutation leads to a new phenotype; if it suits an environmental change it can lead to a relatively rapid change in the species (link: Evolution Expedition).'] },
  { ref: '4.6.2.3', title: 'Selective breeding', tier: 'both', separate: false, points: [
    'Selective breeding (artificial selection) is the process by which humans breed plants and animals for particular genetic characteristics, done for thousands of years since food crops were bred from wild plants and animals were domesticated.',
    'Choose parents with the desired characteristic from a mixed population, breed them, then breed the offspring that show the characteristic, over many generations until all the offspring show it.',
    'Characteristics may be chosen for usefulness or appearance: disease resistance in food crops; animals that produce more meat or milk; domestic dogs with a gentle nature; large or unusual flowers.',
    'Selective breeding can lead to inbreeding, where some breeds are particularly prone to disease or inherited defects. Explain the benefits and risks and consider ethical issues.'] },
  { ref: '4.6.2.4', title: 'Genetic engineering', tier: 'mixed', separate: false, points: [
    'Genetic engineering modifies the genome of an organism by introducing a gene from another organism to give a desired characteristic.',
    'Plant crops have been engineered to be resistant to diseases or to produce bigger, better fruits; bacterial cells have been engineered to produce useful substances such as human insulin to treat diabetes.',
    'GM crops include crops resistant to insect attack or to herbicides and generally show increased yields. Concerns include the effect on populations of wild flowers and insects, and that the effects of eating GM crops on human health have not been fully explored.',
    'Explain the potential benefits and risks of genetic engineering in agriculture and medicine, and that some people have objections. Modern medical research is exploring genetic modification to overcome some inherited disorders.',
    'HT only: describe the main steps: enzymes are used to isolate the required gene; the gene is inserted into a vector, usually a bacterial plasmid or a virus; the vector is used to insert the gene into the required cells; genes are transferred to the cells of animals, plants or microorganisms at an early stage in their development so that they develop with the desired characteristics.',
    'HT only (layout on the web page; to be confirmed in the PDF): interpret information about genetic engineering techniques and make informed judgements about issues such as GM crops.'] },
  { ref: '4.6.2.5', title: 'Cloning', tier: 'both', separate: true, points: [
    'Tissue culture: using small groups of cells from part of a plant to grow identical new plants; important for preserving rare plant species and commercially in nurseries.',
    'Cuttings: an older but simple method used by gardeners to produce many identical new plants from a parent plant.',
    'Embryo transplants: splitting apart cells from a developing animal embryo before they become specialised, then transplanting the identical embryos into host mothers.',
    'Adult cell cloning: the nucleus is removed from an unfertilised egg cell; the nucleus from an adult body cell, such as a skin cell, is inserted; an electric shock stimulates the egg cell to divide to form an embryo; these embryo cells contain the same genetic information as the adult skin cell; when the embryo has developed into a ball of cells it is inserted into the womb of an adult female to continue its development.',
    'Explain the potential benefits and risks of cloning in agriculture and in medicine, and that some people have ethical objections.'] },
  { ref: '4.6.3.3', title: 'The understanding of genetics', tier: 'both', separate: true, points: [
    'Describe the development of our understanding of genetics, including the work of Mendel; understand why the importance of Mendel’s discovery was not recognised until after his death.',
    'In the mid-19th century Gregor Mendel carried out breeding experiments on plants; he observed that the inheritance of each characteristic is determined by “units” passed on to descendants unchanged.',
    'In the late 19th century the behaviour of chromosomes during cell division was observed; in the early 20th century it was observed that chromosomes and Mendel’s “units” behaved in similar ways, leading to the idea that the units, now called genes, were located on chromosomes.',
    'In the mid-20th century the structure of DNA was determined and the mechanism of gene function worked out. This work by many scientists led to the gene theory being developed.'] },
  { ref: '4.1.1.2', title: 'Prokaryotic cells and plasmids (supporting)', tier: 'both', separate: false, home: 'Cellular Expedition', points: [
    'Bacterial cells are prokaryotic: their genetic material is not enclosed in a nucleus; it is a single DNA loop and there may be one or more small rings of DNA called plasmids.'] },
  { ref: '4.2.2.1', title: 'Enzymes and the active site (supporting)', tier: 'both', separate: false, home: 'Digestive Expedition', points: [
    'Enzymes catalyse specific reactions because of the shape of their active site (lock and key model). Used here to show why protein shape matters.'] }
];

/** There is NO AQA required practical for the inheritance content. The six investigations here are virtual educational activities. */
export const REQUIRED_PRACTICALS = [];

export const LEVELS = {
  core: { label: 'GCSE Core', short: 'Core', desc: 'Required for both tiers.' },
  higher: { label: 'Higher Tier only', short: 'HT', desc: 'Assessed on Higher Tier papers only.' },
  support: { label: 'Supporting scientific context', short: 'Context', desc: 'Helps understanding; not directly required by these specification points (or taught mainly in another expedition).' },
  beyond: { label: 'Beyond GCSE', short: 'Advanced Exploration', desc: 'Advanced Exploration: optional molecular detail beyond GCSE. Never needed for GCSE missions, questions or completion.' }
};

/** Cross-expedition coverage: which app in the series is the main home for each topic. */
export const CROSS_EXPEDITION = [
  { topic: 'Mitosis, the cell cycle, cell differentiation, stem cells', home: 'Cellular Expedition', here: 'Mitosis only as a comparison with meiosis and in asexual reproduction; the embryo’s first divisions; one stem-cell link in cloning' },
  { topic: 'Reproductive hormones, menstrual cycle, contraception, IVF', home: 'Neural Expedition', here: 'Fertilisation in the oviduct, and fertilisation compared with implantation only' },
  { topic: 'Natural selection, evolution, speciation, Darwin, Wallace, Lamarck, fossils, extinction, antibiotic resistance, classification', home: 'Evolution Expedition (planned)', here: 'Mutation and variation as the raw material; selective breeding compared with natural selection in one hotspot' },
  { topic: 'Enzymes, active site, digestion', home: 'Digestive Expedition', here: 'A model enzyme shows why amino-acid sequence and shape matter' },
  { topic: 'Insulin, diabetes and blood glucose control', home: 'Neural Expedition', here: 'Human insulin made by genetically modified bacteria' },
  { topic: 'Plant structure, tissues, growth', home: 'Botanical Expedition', here: 'Pea plants, strawberry runners, potato tubers, cuttings and tissue culture' },
  { topic: 'Bacteria, plasmids, culturing microorganisms', home: 'Cellular Expedition', here: 'Plasmids as vectors; bacterial binary fission contrasted with mitosis' },
  { topic: 'Lungs and gas exchange', home: 'Respiratory Expedition', here: 'Mucus in the airways in cystic fibrosis' }
];
