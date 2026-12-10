/**
 * Assessment bank. AO classification follows AQA's definitions:
 * AO1 knowledge/understanding; AO2 application (incl. calculations in context);
 * AO3 analysis, interpretation and evaluation of information/data/methods.
 * tier: 'F' (both tiers) | 'H' (Higher Tier only content) | 'A' (Advanced Exploration: beyond GCSE; shown only on that
 *       pathway, never in a checkpoint challenge, and never needed for GCSE completion). sep: Biology-only content (not in Combined Science).
 * cp: checkpoint whose challenge uses the item (the first five tier-appropriate items of each checkpoint).
 * Families, people and datasets are fictional. Structure reused from Neural Expedition; all content is new.
 */
const mcq = (id, cp, ao, marks, spec, question, options, answer, explain, extra = {}) => ({ id, cp, type: 'mcq', ao, marks, spec, question, options, answer, explain, tier: 'F', ...extra });
const num = (id, cp, ao, marks, spec, question, answer, tolerance, unit, working, extra = {}) => ({ id, cp, type: 'numeric', ao, marks, spec, question, answer, tolerance, unit, working, tier: 'F', ...extra });
const multi = (id, cp, ao, marks, spec, question, options, answers, explain, extra = {}) => ({ id, cp, type: 'multi', ao, marks, spec, question, options, answers, explain, tier: 'F', ...extra });
const H = { tier: 'H' }, ADV = { tier: 'A' }, SEP = { sep: true };

export const QUESTIONS = [
  // ── Checkpoint 1 · Chromosomes and the genome
  mcq('q-gene-def', 'cp1', 'AO1', 1, ['4.6.1.4'], 'What is a gene?', ['A small section of DNA on a chromosome that codes for a particular protein', 'A whole chromosome', 'One of the four bases in DNA', 'A cell that carries genetic information'], 0, 'Each gene codes for a particular sequence of amino acids, to make a specific protein.', { misconceptions: ['M1'] }),
  mcq('q-hierarchy', 'cp1', 'AO1', 1, ['4.6.1.4', '4.1.2.1'], 'Which list is in order from LARGEST to SMALLEST?', ['Nucleus → chromosome → gene → base', 'Gene → chromosome → nucleus → base', 'Chromosome → nucleus → gene → base', 'Base → gene → chromosome → nucleus'], 0, 'The nucleus holds chromosomes; each chromosome is one DNA molecule carrying many genes; each gene is a sequence of bases.', { misconceptions: ['M1'] }),
  mcq('q-46', 'cp1', 'AO1', 1, ['4.6.1.8', '4.1.2.1'], 'How many chromosomes are in a normal human body cell?', ['46, in 23 pairs', '23, in 23 pairs', '23, unpaired', '92, in 46 pairs'], 0, 'Ordinary human body cells contain 23 pairs. Gametes contain 23 (one of each pair).', { misconceptions: ['M4'] }),
  mcq('q-genome-def', 'cp1', 'AO1', 1, ['4.6.1.4'], 'The genome of an organism is…', ['its entire genetic material', 'all the genes on one chromosome', 'the sex chromosomes only', 'the proteins its cells make'], 0, 'The genome is the entire genetic material of an organism.'),
  mcq('q-genome-use', 'cp1', 'AO2', 1, ['4.6.1.4'], 'Doctors compare the genomes of many people with and without heart disease. Which use of the human genome is this?', ['Searching for genes linked to different types of disease', 'Tracing human migration patterns from the past', 'Cloning human organs', 'Making GM crops'], 0, 'Finding genes linked to disease is one of the three uses named in the specification.'),
  mcq('q-chromatin', 'cp1', 'AO1', 1, ['4.1.2.1'], 'Between cell divisions, chromosomes cannot usually be seen with a light microscope. Why?', ['The DNA is spread out loosely, not coiled up tightly', 'Chromosomes are destroyed after each division', 'The chromosomes leave the nucleus', 'Chromosomes are only made just before division'], 0, 'The DNA is always present; it coils tightly (condenses) before division, which makes chromosomes visible.', { misconceptions: ['M2'] }),
  mcq('q-chromatid', 'cp1', 'AO1', 1, ['4.1.2.1'], 'An X-shaped chromosome seen in a dividing cell is…', ['one chromosome that has been copied: two identical copies joined together', 'a pair of chromosomes, one from each parent', 'two different genes joined together', 'a sex chromosome'], 0, 'The two arms of the X are identical copies (called chromatids: beyond GCSE). A pair is two separate chromosomes.', { misconceptions: ['M5'] }),
  mcq('q-chromo-number', 'cp1', 'AO3', 1, ['4.1.2.1'], 'Humans have 46 chromosomes, a potato 48 and a dog 78. What does this data show?', ['Chromosome number does not tell you how complex an organism is', 'Dogs are more complex than humans', 'Potatoes and humans are closely related', 'More chromosomes means more DNA in every case'], 0, 'Chromosome numbers vary widely and do not match complexity.', { misconceptions: ['M3'] }),
  num('q-genes-per', 'cp1', 'AO2', 2, ['4.6.1.4'], 'The human genome has about 20 000 protein-coding genes spread over 23 different chromosomes (one set). Calculate the mean number of genes per chromosome, to the nearest whole number.', 870, 1, 'genes', '20 000 ÷ 23 = 869.6 ≈ 870 genes. (Real chromosomes vary a lot from this mean.)'),
  mcq('q-migration', 'cp1', 'AO3', 1, ['4.6.1.4'], 'Scientists find that people in two distant regions share rare DNA variants. What is the most likely explanation?', ['Their ancestors were linked by past migration', 'They all ate the same food', 'The variants arose by chance in exactly the same way in both regions', 'The genome is identical in all humans'], 0, 'Shared rare variants suggest shared ancestry: one way the genome is used to trace human migration patterns.'),

  // ── Checkpoint 2 · DNA structure
  mcq('q-dna-polymer', 'cp2', 'AO1', 1, ['4.6.1.4'], 'DNA is described as a polymer. This means it is…', ['a long molecule made of many repeating units (nucleotides)', 'a molecule made of protein', 'a single unit that cannot be broken down', 'a mixture of genes and chromosomes'], 0, 'DNA is a polymer of two strands forming a double helix; the repeating units are nucleotides.'),
  mcq('q-nucleotide', 'cp2', 'AO1', 1, ['4.6.1.5'], 'What does each DNA nucleotide contain?', ['A sugar, a phosphate group and one base', 'An amino acid, a sugar and a base', 'Two bases and a phosphate group', 'A gene and a protein'], 0, 'Each nucleotide is a common sugar and a phosphate group with one of four bases attached to the sugar.', SEP),
  mcq('q-backbone', 'cp2', 'AO1', 1, ['4.6.1.5'], 'What forms the long “backbone” of each DNA strand?', ['Alternating sugar and phosphate sections', 'Pairs of bases', 'Amino acids', 'Proteins that DNA is wrapped around'], 0, 'The strands are alternating sugar and phosphate sections, with a base attached to each sugar.', SEP),
  mcq('q-four-bases', 'cp2', 'AO1', 1, ['4.6.1.5'], 'Which four bases are found in DNA?', ['A, C, G and T', 'A, C, G and U', 'A, B, C and D', 'X, Y, A and T'], 0, 'DNA contains A, C, G and T. (U is found in RNA, which is beyond GCSE.)', SEP),
  mcq('q-interpret-diagram', 'cp2', 'AO2', 1, ['4.6.1.5'], 'In a DNA diagram, one strand reads 5 units: sugar–phosphate–sugar–phosphate–sugar, each sugar with a base. How many nucleotides are shown?', ['3', '5', '2', '6'], 0, 'One nucleotide = one sugar + phosphate + base. Three sugars means three nucleotides.', SEP),
  num('q-bases-count', 'cp2', 'AO2', 2, ['4.6.1.5'], 'A short double-stranded DNA molecule is 1000 base pairs long. How many nucleotides does it contain?', 2000, 0, 'nucleotides', 'Each base pair is two bases, and each base belongs to one nucleotide: 1000 × 2 = 2000.', SEP),
  mcq('q-complement', 'cp2', 'AO2', 1, ['4.6.1.5'], 'One DNA strand reads ATG CCA. What is the sequence of the complementary strand?', ['TAC GGT', 'ATG CCA', 'UAC GGU', 'GCA TTG'], 0, 'A pairs with T and C pairs with G.', { ...H, ...SEP, misconceptions: ['M13'] }),
  num('q-chargaff-calc', 'cp2', 'AO2', 2, ['4.6.1.5'], 'In a sample of double-stranded DNA, 30% of the bases are A. What percentage of the bases are C?', 20, 0, '%', 'A = T, so T = 30%; A + T = 60%; C + G = 40%; C = G = 20%.', { ...H, ...SEP }),
  mcq('q-pairs-why', 'cp2', 'AO3', 1, ['4.6.1.5'], 'In every DNA sample tested, the amount of A equals the amount of T, and C equals G. Which conclusion does this support?', ['A always pairs with T and C always pairs with G across the two strands', 'DNA has only one strand', 'Each gene contains equal numbers of all four bases', 'A and T are the same molecule'], 0, 'Equal amounts are expected if bases pair in a fixed, complementary way.', { ...H, ...SEP }),
  mcq('q-gene-order', 'cp2', 'AO1', 1, ['4.6.1.5'], 'What controls the order in which amino acids are joined to make a protein?', ['The order of bases in the gene', 'The number of chromosomes', 'The sugar–phosphate backbone', 'The size of the nucleus'], 0, 'A sequence of three bases codes for one amino acid, so the base order sets the amino acid order.', SEP),
  mcq('q-why-double', 'cp2', 'AO3', 1, ['4.6.1.4'], 'A student says “a model made from paper cannot help us understand DNA, because DNA is not made of paper”. Which response is best?', ['Models simplify; they can show structure (two strands, base pairs) even though materials and scale differ', 'The student is right: only real DNA can be studied', 'Paper models are exactly like real DNA', 'Models are only useful if they are the same size as the real thing'], 0, 'All models have limitations, but they help explain structure and make predictions.'),

  // ── Checkpoint 3 · Meiosis
  mcq('q-meiosis-mitosis', 'cp3', 'AO1', 1, ['4.6.1.1', '4.6.1.2'], 'Which statement about meiosis is correct?', ['It makes four genetically different gametes, each with a single set of chromosomes', 'It makes two identical body cells', 'It is used for growth and repair', 'It happens in every body cell'], 0, 'Meiosis: two divisions, four genetically different gametes. Mitosis makes identical cells.', { misconceptions: ['M7'] }),
  mcq('q-halve-why', 'cp3', 'AO1', 1, ['4.6.1.2'], 'Why must gametes contain half the normal number of chromosomes?', ['So that fertilisation restores the full number of chromosomes', 'So that gametes are smaller and faster', 'So that offspring have fewer genes', 'So that only dominant alleles are passed on'], 0, 'Meiosis halves the number; fertilisation restores it (23 + 23 = 46 in humans).'),
  num('q-gamete-number', 'cp3', 'AO2', 1, ['4.6.1.2'], 'A dog body cell has 78 chromosomes. How many chromosomes does a dog sperm cell have?', 39, 0, 'chromosomes', 'Gametes have a single set: 78 ÷ 2 = 39.'),
  mcq('q-divisions', 'cp3', 'AO1', 1, ['4.6.1.2'], 'In meiosis, how many times does the cell divide and how many cells are made from one cell?', ['Twice; four cells', 'Once; two cells', 'Twice; two cells', 'Once; four cells'], 0, 'Copies of the genetic information are made, then the cell divides twice to form four gametes.', { misconceptions: ['M7'] }),
  mcq('q-copy-number', 'cp3', 'AO2', 1, ['4.6.1.2'], 'A cell with 4 chromosomes copies its DNA before meiosis. How many chromosomes does it have straight after copying?', ['4, each now made of two identical copies', '8', '2', '16'], 0, 'Copying makes a second copy of each chromosome, joined to the first; the number of chromosomes stays the same until the copies separate.', { misconceptions: ['M6'] }),
  mcq('q-combos', 'cp3', 'AO2', 1, ['4.6.1.2'], 'A cell has 2 pairs of chromosomes. How many different combinations of chromosomes can its gametes have?', ['4', '2', '8', '1'], 0, 'Each pair sorts independently: 2 × 2 = 4 combinations (2ⁿ where n = number of pairs).', { misconceptions: ['M8'] }),
  num('q-human-combos', 'cp3', 'AO2', 2, ['4.6.1.2'], 'The number of possible chromosome combinations in a gamete is 2ⁿ, where n is the number of pairs. Humans have 23 pairs. Calculate 2²³ and give your answer in millions to 1 decimal place.', 8.4, 0.05, 'million', '2²³ = 8 388 608 ≈ 8.4 million. (Crossing over, beyond GCSE, adds even more.)'),
  num('q-gametes-from-cells', 'cp3', 'AO2', 1, ['4.6.1.2'], 'In a testis, 10 cells each complete meiosis. How many sperm cells are made?', 40, 0, 'sperm cells', 'Each cell divides twice to form four gametes: 10 × 4 = 40.'),
  mcq('q-variation-from-meiosis', 'cp3', 'AO1', 1, ['4.6.1.1'], 'Why does sexual reproduction produce variety in the offspring?', ['Genetic information from two parents is mixed', 'Offspring are made by mitosis only', 'All gametes are identical', 'Only one parent is involved'], 0, 'Meiosis makes varied gametes, and fertilisation mixes genetic information from two parents.'),
  mcq('q-crossing-over', 'cp3', 'AO3', 1, ['4.6.1.2'], 'In the meiosis simulator, crossing over is turned OFF. Two gametes made from the same cell after the first division are compared. What would you predict?', ['They are genetically identical to each other', 'They are all different', 'They have twice the number of chromosomes', 'They contain no alleles'], 0, 'Without crossing over, sister chromatids are identical, so the two gametes they become are identical. Crossing over (beyond GCSE) makes all four different.', { ...ADV, misconceptions: ['M8'] }),
  multi('q-mitosis-or-meiosis', 'cp3', 'AO1', 2, ['4.6.1.1', '4.1.2.2'], 'Select ALL the statements that describe MITOSIS.', ['Produces genetically identical cells', 'Used in growth and repair', 'Produces gametes', 'Involves two divisions', 'Used in asexual reproduction'], [0, 1, 4], 'Mitosis: one division, identical cells, growth, repair and asexual reproduction.', { misconceptions: ['M7'] }),
  mcq('q-zygote-divide', 'cp3', 'AO1', 1, ['4.6.1.2'], 'After fertilisation, how does the zygote grow into an embryo?', ['It divides by mitosis, and later its cells differentiate', 'It divides by meiosis', 'It fuses with more gametes', 'It grows larger without dividing'], 0, 'The new cell divides by mitosis; as the embryo develops, cells differentiate.', { misconceptions: ['M10'] }),

  // ── Checkpoint 4 · Reproduction
  mcq('q-sexual-def', 'cp4', 'AO1', 1, ['4.6.1.1'], 'Sexual reproduction involves…', ['the fusion of male and female gametes', 'one parent and no gametes', 'only mitosis', 'making clones'], 0, 'In sexual reproduction male and female gametes fuse, mixing genetic information.'),
  mcq('q-plant-gametes', 'cp4', 'AO1', 1, ['4.6.1.1'], 'In flowering plants the gametes are…', ['pollen and egg cells', 'seeds and spores', 'sperm and pollen', 'runners and tubers'], 0, 'Flowering plants: pollen (male) and egg cells (female). Animals: sperm and egg cells.'),
  mcq('q-asexual-def', 'cp4', 'AO1', 1, ['4.6.1.1'], 'Why are offspring from asexual reproduction genetically identical to the parent?', ['Only one parent and only mitosis are involved, so there is no mixing of genetic information', 'They are made by meiosis', 'Gametes from two parents fuse', 'Their environment is identical'], 0, 'Asexual reproduction: one parent, no fusion of gametes, only mitosis → clones.'),
  mcq('q-fert-where', 'cp4', 'AO1', 1, ['4.6.1.1'], 'Where does fertilisation normally happen in humans?', ['In the oviduct', 'In the uterus', 'In the ovary', 'In the vagina'], 0, 'Fertilisation is normally in the oviduct; the embryo then moves to the uterus.', { misconceptions: ['M9'] }),
  mcq('q-strawberry', 'cp4', 'AO2', 1, ['4.6.1.3'], 'Strawberry plants grow runners, and also produce seeds after pollination. Why is this useful?', ['Runners make identical plants quickly; seeds give variation', 'Runners give variation; seeds are clones', 'Both methods produce clones', 'Both methods need two parents'], 0, 'Many plants reproduce sexually by seeds and asexually by runners (strawberry) or bulbs (daffodil).', SEP),
  mcq('q-asexual-adv', 'cp4', 'AO1', 1, ['4.6.1.3'], 'Which is an advantage of asexual reproduction?', ['Only one parent is needed, so no time or energy is spent finding a mate', 'It produces variation', 'It protects against all diseases', 'Offspring are always better suited to a changing environment'], 0, 'Asexual reproduction is faster and more efficient, and many identical offspring can be made when conditions are favourable.', { ...SEP, misconceptions: ['M12'] }),
  mcq('q-sexual-adv', 'cp4', 'AO2', 1, ['4.6.1.3'], 'A disease spreads through a field of plants that are all clones. Why might the whole crop be lost?', ['They are genetically identical, so if one is not resistant, none are', 'Clones cannot get diseases', 'Clones reproduce too slowly', 'Clones have extra chromosomes'], 0, 'Without variation, no individuals may have resistance; sexual reproduction gives variation that can give a survival advantage.', SEP),
  mcq('q-malaria', 'cp4', 'AO1', 1, ['4.6.1.3'], 'The malarial parasite reproduces…', ['asexually in the human host and sexually in the mosquito', 'sexually in the human host only', 'by spores in the soil', 'only by binary fission'], 0, 'A specification example of an organism that uses both methods.', SEP),
  mcq('q-fungi', 'cp4', 'AO1', 1, ['4.6.1.3'], 'Many fungi reproduce asexually by spores and also sexually. What does sexual reproduction give them?', ['Variation', 'Identical offspring', 'Faster growth', 'More chromosomes'], 0, 'Sexual reproduction gives variation in the offspring.', SEP),
  mcq('q-new-organism', 'cp4', 'AO3', 2, ['4.6.1.3'], 'Aphids reproduce asexually through spring and summer, then sexually in autumn before winter. Which explanation is best?', ['Asexual reproduction builds numbers quickly while food is plentiful; sexual reproduction gives variation before harsher, changing conditions', 'Aphids cannot find mates in summer', 'Asexual reproduction is only possible in cold weather', 'Sexual reproduction is faster'], 0, 'You can apply the advantages of each method to any organism given suitable information.', SEP),
  mcq('q-fission', 'cp4', 'AO1', 1, ['4.1.1.2'], 'Bacteria reproduce by binary fission. Which statement is correct?', ['The DNA loop is copied and the cell splits in two; it is not mitosis because there is no nucleus', 'It is the same as mitosis', 'It needs two parent cells', 'It produces gametes'], 0, 'Bacteria are prokaryotes: no nucleus, so no mitosis.', { misconceptions: ['M11'] }),
  mcq('q-yeast', 'cp4', 'AO2', 1, ['4.6.1.1'], 'Yeast cells in a sugar solution grow buds that break off as new cells. Predict how the new cells compare with the parent.', ['Genetically identical, because this is asexual reproduction by mitosis', 'Genetically different, because gametes fuse', 'Half the number of chromosomes', 'Unable to reproduce'], 0, 'Budding is asexual: one parent, no gametes, offspring are clones.'),

  // ── Checkpoint 5 · From gene to protein
  mcq('q-triplet', 'cp5', 'AO1', 1, ['4.6.1.5'], 'How many bases code for one amino acid?', ['3', '1', '2', '4'], 0, 'A sequence of three bases is the code for a particular amino acid.', SEP),
  num('q-bases-aa', 'cp5', 'AO2', 1, ['4.6.1.5'], 'The coding part of a gene is 900 bases long. What is the maximum number of amino acids it can code for?', 300, 0, 'amino acids', '900 ÷ 3 = 300 amino acids.', SEP),
  num('q-aa-bases', 'cp5', 'AO2', 1, ['4.6.1.5'], 'A protein has 51 amino acids. What is the minimum number of bases needed to code for it?', 153, 0, 'bases', '51 × 3 = 153 bases (not counting the signal to stop).', SEP),
  mcq('q-read-code', 'cp5', 'AO2', 2, ['4.6.1.5'], 'In a model code, GGA codes for glycine (Gly), AAA for lysine (Lys) and TTC for phenylalanine (Phe). Which amino acid order does the sequence GGA AAA TTC GGA code for?', ['Gly – Lys – Phe – Gly', 'Phe – Lys – Gly – Gly', 'Gly – Gly – Lys – Phe', 'Lys – Gly – Phe – Lys'], 0, 'Read the bases in threes, in order: GGA = Gly, AAA = Lys, TTC = Phe, GGA = Gly.', SEP),
  mcq('q-gene-trait', 'cp5', 'AO1', 1, ['4.6.1.4', '4.6.1.6'], 'How does a gene affect a characteristic?', ['It codes for a protein; the protein’s activity contributes to the characteristic', 'The gene itself is the characteristic', 'It changes the shape of the nucleus', 'It decides which chromosomes the cell has'], 0, 'Genes code for proteins. Alleles operate at a molecular level to develop characteristics.', { misconceptions: ['M16'] }),
  mcq('q-protein-types', 'cp5', 'AO1', 1, ['4.6.1.5'], 'Which list contains three types of protein named in the specification?', ['Enzymes, hormones (e.g. insulin) and structural proteins (e.g. collagen)', 'Glucose, starch and cellulose', 'Enzymes, DNA and fats', 'Hormones, chromosomes and bases'], 0, 'After folding, a protein can work as an enzyme, a hormone or a structure such as collagen.', { ...H, ...SEP, misconceptions: ['M15'] }),
  mcq('q-ribosome-template', 'cp5', 'AO1', 1, ['4.6.1.5'], 'Where are proteins synthesised?', ['On ribosomes in the cytoplasm, using a template copied from the gene', 'Inside the chromosomes', 'In the cell membrane', 'In the nucleus, directly on the DNA'], 0, 'Proteins are made on ribosomes according to a template; the DNA stays in the nucleus.', { ...H, ...SEP, misconceptions: ['M14'] }),
  mcq('q-carrier-mol', 'cp5', 'AO1', 1, ['4.6.1.5'], 'What is the role of carrier molecules in protein synthesis?', ['They bring specific amino acids to the ribosome in the correct order', 'They carry DNA out of the nucleus', 'They fold the protein', 'They join the two DNA strands'], 0, 'Carrier molecules bring specific amino acids to add to the growing chain in the correct order.', { ...H, ...SEP }),
  mcq('q-fold', 'cp5', 'AO2', 1, ['4.6.1.5'], 'Two proteins contain exactly the same 20 kinds of amino acid but in different orders. What will be different?', ['Their shape, so their function', 'Nothing — they are the same protein', 'Only their colour', 'The number of chromosomes'], 0, 'The order of amino acids determines how the chain folds into a unique shape, which lets the protein do its job.', { ...H, ...SEP }),
  mcq('q-synthesis-order', 'cp5', 'AO1', 2, ['4.6.1.5'], 'Which is the correct order for protein synthesis?', ['Template copied from gene → template moves to ribosome → carriers bring amino acids → chain folds', 'Chain folds → carriers bring amino acids → template copied → ribosome reads DNA', 'Ribosome enters nucleus → reads DNA → makes amino acids → template forms', 'Amino acids join → gene is copied → template folds → protein moves to nucleus'], 0, 'This is the simple description of protein synthesis required at Higher Tier.', { ...H, ...SEP }),
  mcq('q-dna-affects', 'cp5', 'AO3', 1, ['4.6.1.5'], 'Two people have different alleles of the same enzyme gene. One makes an enzyme that works faster. What is the best explanation?', ['A different base sequence gives a different amino acid sequence, so the enzyme’s shape and activity differ', 'One person has more chromosomes', 'The enzyme is made in a different organ', 'The faster person has more genes'], 0, 'Explain simply how the structure of DNA affects the protein made.', { ...H, ...SEP }),

  // ── Checkpoint 6 · Inheritance
  mcq('q-allele', 'cp6', 'AO1', 1, ['4.6.1.6'], 'An allele is…', ['a different form of the same gene', 'a pair of chromosomes', 'a type of gamete', 'a characteristic you can see'], 0, 'Each gene may have different forms called alleles.'),
  mcq('q-genotype-phenotype', 'cp6', 'AO1', 1, ['4.6.1.6'], 'A pea plant has the alleles Pp and purple flowers. Which is its phenotype?', ['Purple flowers', 'Pp', 'Heterozygous', 'P'], 0, 'Genotype = alleles (Pp). Phenotype = the characteristic expressed (purple flowers).'),
  mcq('q-hetero', 'cp6', 'AO1', 1, ['4.6.1.6'], 'Which genotype is heterozygous?', ['Ff', 'FF', 'ff', 'XX'], 0, 'Heterozygous = two different alleles.'),
  mcq('q-recessive-show', 'cp6', 'AO2', 1, ['4.6.1.6'], 'White flower colour in peas is recessive (p). Which genotype gives white flowers?', ['pp', 'Pp', 'PP', 'Any of them'], 0, 'A recessive allele is only expressed if two copies are present.'),
  num('q-punnett-pp', 'cp6', 'AO2', 2, ['4.6.1.6'], 'Two pea plants, both Pp, are crossed. What percentage of the offspring are expected to have white flowers (pp)?', 25, 0, '%', 'Gametes P or p from each parent → PP : Pp : Pp : pp. 1 in 4 = 25%.'),
  num('q-ratio-predict', 'cp6', 'AO2', 2, ['4.6.1.6'], 'A cross of Pp × Pp produces 400 seeds. How many plants would you expect to have white flowers (pp)?', 100, 0, 'plants', 'Expected proportion of pp = 1/4. 400 × 1/4 = 100. The real number will vary a little by chance.'),
  mcq('q-dominant-common', 'cp6', 'AO3', 1, ['4.6.1.6'], 'Polydactyly is caused by a dominant allele, yet it is rare. What does this show?', ['Dominant does not mean common; it means expressed with one copy', 'The allele must be recessive', 'Dominant alleles always become common', 'Polydactyly is not inherited'], 0, 'Dominance describes expression, not frequency.', { misconceptions: ['M17'] }),
  mcq('q-each-child', 'cp6', 'AO2', 1, ['4.6.1.6'], 'Two carriers (Ff) already have three children without cystic fibrosis. What is the probability that their next child has cystic fibrosis?', ['0.25', '1', '0', '0.75'], 0, 'Each fertilisation is independent. The probability is 0.25 every time.', { misconceptions: ['M19'] }),
  mcq('q-sample-size', 'cp6', 'AO3', 1, ['4.6.1.6'], 'A student crossed Pp × Pp and got 6 purple : 4 white. Another got 299 purple : 101 white. Which statement is best?', ['The larger sample is closer to 3:1 because chance has less effect on large samples', 'The first cross must have been done wrongly', 'The expected ratio is wrong', 'Small samples always give exact ratios'], 0, 'Observed ratios get closer to the expected ratio as the number of offspring increases.', { misconceptions: ['M20'] }),
  num('q-mendel-ratio', 'cp6', 'AO2', 2, ['4.6.3.3', '4.6.1.6'], 'Mendel counted 705 purple-flowered and 224 white-flowered pea plants. Calculate the ratio purple : white in the form x : 1, to 2 decimal places.', 3.15, 0.01, ': 1', '705 ÷ 224 = 3.147… ≈ 3.15 : 1, close to the expected 3 : 1.', SEP),
  mcq('q-many-genes', 'cp6', 'AO1', 1, ['4.6.1.6'], 'Which statement about characteristics is correct?', ['Most characteristics are the result of multiple genes interacting', 'Every characteristic is controlled by one gene', 'Genes do not affect characteristics', 'Only eye colour is controlled by genes'], 0, 'Some characteristics (fur colour in mice, red-green colour blindness) are controlled by a single gene, but most involve many genes.', { misconceptions: ['M21'] }),
  mcq('q-single-gene', 'cp6', 'AO1', 1, ['4.6.1.6'], 'Which characteristic does the specification give as controlled by a single gene?', ['Red-green colour blindness in humans', 'Human height', 'Intelligence', 'Body mass'], 0, 'Fur colour in mice and red-green colour blindness are the specification examples.'),
  mcq('q-ht-cross', 'cp6', 'AO2', 2, ['4.6.1.6'], 'A mouse with black fur (Bb) is crossed with a mouse with brown fur (bb). Predict the ratio of offspring phenotypes.', ['1 black : 1 brown', '3 black : 1 brown', 'All black', 'All brown'], 0, 'Gametes B or b × b only → Bb : bb = 1 : 1.', H),
  mcq('q-test-cross', 'cp6', 'AO3', 2, ['4.6.1.6'], 'A black mouse (genotype unknown) is crossed with a brown mouse (bb). All 18 offspring are black. What is the most likely genotype of the black parent?', ['BB', 'Bb', 'bb', 'It cannot be predicted at all'], 0, 'If the parent were Bb, about half the offspring would be expected to be brown. 18 black out of 18 strongly suggests BB (it is still a probability, not a proof).', H),
  mcq('q-reliable', 'cp6', 'AO3', 2, ['4.6.1.6'], 'Three groups crossed Pp × Pp pea plants. Group A got 14 purple : 6 white, group B 31 : 9 and group C 152 : 48. Which result gives the best evidence for a 3 : 1 ratio, and why?', ['Group C, because the largest sample reduces the effect of chance', 'Group A, because it was done first', 'Group B, because its ratio is closest to 3 : 1', 'None, because none is exactly 3 : 1'], 0, 'C = 3.17 : 1 from 200 plants. Bigger samples give more reliable estimates of the expected ratio.', { misconceptions: ['M20'] }),

  // ── Checkpoint 7 · Disorders, sex and variation
  mcq('q-cf-cause', 'cp7', 'AO1', 1, ['4.6.1.7'], 'Cystic fibrosis is…', ['a disorder of cell membranes caused by a recessive allele', 'caused by a dominant allele', 'an infectious disease', 'caused by having extra chromosomes'], 0, 'CF is a disorder of cell membranes caused by a recessive allele.'),
  mcq('q-poly-cause', 'cp7', 'AO1', 1, ['4.6.1.7'], 'Polydactyly (extra fingers or toes) is caused by…', ['a dominant allele', 'a recessive allele', 'the environment', 'a mutation in the sex chromosomes'], 0, 'Polydactyly is caused by a dominant allele, so one copy is enough.'),
  mcq('q-carrier', 'cp7', 'AO1', 1, ['4.6.1.7', '4.6.1.6'], 'Why does a carrier of cystic fibrosis (Ff) not have the disorder?', ['The dominant allele makes enough working protein', 'Carriers have no CF allele', 'The f allele only works in children', 'Carriers have a mild form of CF'], 0, 'One working allele is enough; the recessive allele is only expressed when there are two copies.', { misconceptions: ['M18'] }),
  num('q-poly-cross', 'cp7', 'AO2', 2, ['4.6.1.7', '4.6.1.6'], 'A parent with polydactyly (Dd) has children with a partner who does not (dd). What is the probability, as a percentage, that a child has polydactyly?', 50, 0, '%', 'Dd × dd → Dd : dd = 1 : 1, so 50%.'),
  mcq('q-sex-sperm', 'cp7', 'AO1', 1, ['4.6.1.8'], 'Which gamete determines the sex of a human baby?', ['The sperm, because it can carry an X or a Y chromosome', 'The egg, because it carries an X or a Y', 'Both equally', 'Neither: sex is decided after birth'], 0, 'All eggs carry an X; about half of sperm carry X and half carry Y.', { misconceptions: ['M22'] }),
  mcq('q-xx', 'cp7', 'AO1', 1, ['4.6.1.8'], 'Which sex chromosomes does a human male have?', ['XY', 'XX', 'YY', 'XXY'], 0, 'Females XX; males XY.'),
  num('q-boys', 'cp7', 'AO2', 1, ['4.6.1.8'], 'A couple already have two girls. What is the probability, as a decimal, that their next child is a boy?', 0.5, 0, '', 'XX × XY → XX : XY = 1 : 1, so 0.5 each time, whatever happened before.', { misconceptions: ['M19'] }),
  num('q-sex-number', 'cp7', 'AO2', 1, ['4.6.1.8'], 'A hospital records 2000 births in a year. About how many boys would you expect?', 1000, 0, 'boys', 'Probability of a boy = 0.5; 2000 × 0.5 = 1000. The actual number varies by chance.'),
  num('q-poly-both', 'cp7', 'AO2', 2, ['4.6.1.7', '4.6.1.6'], 'Two parents both have polydactyly and are both heterozygous (Dd). What percentage of their children are expected NOT to have polydactyly?', 25, 0, '%', 'Dd × Dd → DD : Dd : Dd : dd. Only dd (1 in 4 = 25%) has the usual number of digits.'),
  mcq('q-pedigree', 'cp7', 'AO3', 2, ['4.6.1.6', '4.6.1.7'], 'In a family tree, two parents without a disorder have a child with it. What does this show?', ['The disorder is caused by a recessive allele and both parents are carriers', 'The disorder is caused by a dominant allele', 'The disorder is not inherited', 'Only the mother carries the allele'], 0, 'Unaffected parents can only have an affected child if each passes on a hidden (recessive) allele.'),
  mcq('q-screening-ethics', 'cp7', 'AO3', 2, ['4.6.1.7'], 'Which statement about embryo screening is an ETHICAL issue rather than an economic one?', ['Some people think it is wrong to destroy embryos that have a disorder allele', 'Screening is expensive', 'Treating a disorder for life costs money', 'Screening needs specialist laboratories'], 0, 'Ethical issues are about right and wrong; economic issues are about cost.'),
  mcq('q-screening-what', 'cp7', 'AO1', 1, ['4.6.1.7'], 'What is embryo screening?', ['Testing cells from an embryo for alleles that cause genetic disorders', 'Changing the alleles in an embryo', 'Cloning an embryo', 'Counting the embryo’s chromosomes only after birth'], 0, 'Embryos can be screened for the alleles that cause genetic disorders.'),
  mcq('q-variation-cause', 'cp7', 'AO2', 1, ['4.6.2.1'], 'Cuttings from one geranium plant are grown in sun and in shade. The plants in the shade are taller and paler. What causes this variation?', ['The environment, because the plants are genetically identical', 'Genes only', 'Mutations in each cutting', 'Sexual reproduction'], 0, 'Clones have identical genes, so differences between them are environmental.', { misconceptions: ['M29', 'M12'] }),
  mcq('q-continuous', 'cp7', 'AO2', 1, ['4.6.2.1'], 'Which graph type best shows the variation in seedling height?', ['A histogram, because height is continuous', 'A bar chart, because height is discontinuous', 'A pie chart', 'A line graph against time'], 0, 'Continuous data are grouped into classes and shown as a histogram.'),
  num('q-mean-height', 'cp7', 'AO2', 2, ['4.6.2.1'], 'Five seedlings measure 12, 15, 14, 18 and 16 cm. Calculate the mean height.', 15, 0, 'cm', '(12 + 15 + 14 + 18 + 16) ÷ 5 = 75 ÷ 5 = 15 cm.'),
  mcq('q-mutation-effect', 'cp7', 'AO1', 1, ['4.6.2.1'], 'Which statement about genetic variants is correct?', ['Most have no effect on the phenotype, some influence it and very few determine it', 'All variants are harmful', 'All variants determine the phenotype', 'Variants never arise from mutations'], 0, 'All variants arise from mutations; most have no effect on the phenotype.', { misconceptions: ['M23'] }),
  mcq('q-mutation-continuous', 'cp7', 'AO1', 1, ['4.6.2.1'], 'How often do mutations occur?', ['Continuously', 'Only when cells are exposed to radiation', 'Only once in a lifetime', 'Never in humans'], 0, 'Mutations occur continuously. Radiation and some chemicals increase the rate.', { misconceptions: ['M24'] }),

  // ── Checkpoint 8 · Mutation lab
  mcq('q-mutation-def', 'cp8', 'AO1', 1, ['4.6.2.1'], 'A mutation is…', ['a change in the base sequence of DNA', 'a change in the number of cells', 'an inherited disorder', 'a new type of protein made by a ribosome'], 0, 'A mutation changes the DNA base sequence; this can produce a new variant.'),
  mcq('q-new-phenotype', 'cp8', 'AO1', 1, ['4.6.2.1'], 'Very rarely, a mutation leads to a new phenotype. If it suits a change in the environment…', ['it can lead to a relatively rapid change in the species', 'the organism will always die', 'it is removed by meiosis', 'it changes every individual immediately'], 0, 'This links to natural selection (Evolution Expedition).'),
  mcq('q-variants-pop', 'cp8', 'AO2', 1, ['4.6.2.1'], 'In a population of mice, fur colour varies. Where did the different fur colour alleles originally come from?', ['Mutations', 'The environment', 'Meiosis making new genes', 'Selective breeding by the mice'], 0, 'All variants arise from mutations; meiosis and fertilisation shuffle existing alleles.'),
  mcq('q-moths', 'cp8', 'AO2', 2, ['4.6.2.1'], 'A mutation gives a few moths in a population a darker colour. The trees they rest on become darker because of pollution. Predict what is likely to happen over many generations.', ['Dark moths become more common, because they are better camouflaged and more survive to breed', 'All moths immediately turn dark', 'The mutation disappears because mutations are harmful', 'Nothing changes, because the environment does not affect survival'], 0, 'A new phenotype that suits an environmental change can lead to a relatively rapid change in the species (see the Evolution Expedition).'),
  mcq('q-silent', 'cp8', 'AO2', 1, ['4.6.1.5'], 'In the mutation lab, one base in a triplet changes, but the triplet still codes for the same amino acid. What happens to the protein?', ['Nothing: the amino acid sequence and shape are unchanged', 'The protein is much longer', 'The protein cannot fold', 'The protein becomes a hormone'], 0, 'Several triplets can code for the same amino acid, so many mutations do not alter the protein.', { ...H, ...SEP, misconceptions: ['M23'] }),
  mcq('q-active-site', 'cp8', 'AO2', 2, ['4.6.1.5', '4.2.2.1'], 'A mutation changes one amino acid in the active site of an enzyme. Explain the most likely effect.', ['The active site changes shape, so the substrate may no longer fit and the enzyme may not work', 'The enzyme works faster because it is new', 'The enzyme becomes a carbohydrate', 'The substrate changes shape to fit'], 0, 'A few mutations code for an altered protein with a different shape; an enzyme may no longer fit its substrate binding site.', { ...H, ...SEP }),
  mcq('q-structural', 'cp8', 'AO2', 1, ['4.6.1.5'], 'A mutation changes the shape of a structural protein such as collagen. What could happen?', ['It may lose its strength', 'It becomes an enzyme', 'Nothing can ever change', 'It turns into DNA'], 0, 'A structural protein may lose its strength if its shape changes.', { ...H, ...SEP }),
  mcq('q-noncoding', 'cp8', 'AO1', 1, ['4.6.1.5'], 'Not all parts of DNA code for proteins. What can some non-coding DNA do?', ['Switch genes on and off', 'Make the cell membrane', 'Carry amino acids', 'Nothing at all'], 0, 'Variations in non-coding DNA may affect how genes are expressed.', { ...H, ...SEP, misconceptions: ['M25'] }),
  mcq('q-frameshift', 'cp8', 'AO3', 2, ['4.6.1.5'], 'In the mutation lab, deleting ONE base changes many amino acids after it, but deleting THREE neighbouring bases changes only one. Why?', ['Bases are read in threes; removing one shifts every triplet after it, removing three keeps the rest in step', 'Deleting three bases is always harmless', 'One base codes for many amino acids', 'The ribosome skips mutations'], 0, 'Bases are read in threes from the start of the gene. This is the AQA modelling activity for insertions and deletions.', { ...H, ...SEP }),
  mcq('q-mut-evidence', 'cp8', 'AO3', 2, ['4.6.2.1'], 'A study sequences one gene in 1000 people and finds 40 variants. 37 have no detectable effect. What conclusion is valid?', ['Most variants in this gene do not affect the phenotype', 'Mutations are always harmful', 'The gene is not inherited', '40 variants means 40 disorders'], 0, 'Consistent with “most variants have no effect on the phenotype”.'),

  // ── Checkpoint 9 · Biotechnology and history
  mcq('q-sb-def', 'cp9', 'AO1', 1, ['4.6.2.3'], 'Selective breeding is…', ['humans choosing parents with desired characteristics and breeding them over many generations', 'adding a gene from another species', 'making a clone from a body cell', 'natural selection in the wild'], 0, 'Selective breeding (artificial selection): choose, breed, repeat over many generations.'),
  mcq('q-sb-steps', 'cp9', 'AO1', 2, ['4.6.2.3'], 'Which is the correct order of steps in selective breeding?', ['Choose parents with the characteristic → breed them → choose the best offspring → repeat over many generations', 'Insert gene → grow bacteria → harvest', 'Remove nucleus → insert body cell nucleus → electric shock', 'Breed any parents → wait one generation → finish'], 0, 'Continue over many generations until all the offspring show the desired characteristic.'),
  mcq('q-inbreeding', 'cp9', 'AO1', 1, ['4.6.2.3'], 'What is a risk of selective breeding?', ['Inbreeding, which makes some breeds prone to disease or inherited defects', 'Offspring become genetically engineered', 'Animals get extra chromosomes', 'It always produces clones'], 0, 'Breeding closely related individuals reduces variation and raises the chance of harmful recessive alleles meeting.'),
  mcq('q-ge-def', 'cp9', 'AO1', 1, ['4.6.2.4'], 'Genetic engineering is…', ['modifying an organism’s genome by introducing a gene from another organism', 'breeding plants with the best characteristics', 'making identical copies of an animal', 'screening embryos'], 0, 'Genetic engineering moves a gene into a genome to give a desired characteristic.', { misconceptions: ['M28'] }),
  mcq('q-insulin-bacteria', 'cp9', 'AO2', 1, ['4.6.2.4'], 'Why are bacteria used to make human insulin?', ['They reproduce quickly and can be engineered with the human insulin gene', 'Bacteria naturally make human insulin', 'Bacteria have a nucleus like human cells', 'Insulin is a bacterial protein'], 0, 'Bacteria engineered with the human gene produce insulin used to treat diabetes.'),
  mcq('q-ge-steps', 'cp9', 'AO1', 2, ['4.6.2.4'], 'Which order describes genetic engineering?', ['Enzymes isolate the gene → gene inserted into a vector (plasmid or virus) → vector inserts gene into cells', 'Vector inserted → gene isolated → enzymes added', 'Cell cloned → gene removed → plasmid destroyed', 'Gene copied by meiosis → inserted into gamete'], 0, 'HT: enzymes isolate the gene; it is inserted into a vector; the vector inserts it into the required cells.', H),
  mcq('q-early-stage', 'cp9', 'AO1', 1, ['4.6.2.4'], 'Why are genes transferred into plants and animals at an early stage of development?', ['So that they develop with the desired characteristics in all their cells', 'Because adult cells have no DNA', 'So that the organism is a clone', 'Because early embryos have no chromosomes'], 0, 'HT: genes are transferred at an early stage so the organism develops with the characteristic.', H),
  mcq('q-gm-concern', 'cp9', 'AO3', 1, ['4.6.2.4'], 'Which is a concern about GM crops mentioned in the specification?', ['Effects on populations of wild flowers and insects', 'They always reduce yield', 'They cannot be eaten', 'They make the soil radioactive'], 0, 'Concerns include effects on wild flowers and insects and that long-term effects of eating GM crops are not fully explored.'),
  mcq('q-gm-data', 'cp9', 'AO3', 2, ['4.6.2.4'], 'In a (fictional) trial, insect-resistant GM maize gave 9.4 t/ha and non-GM maize 8.1 t/ha, from one farm in one year. What is the main limitation of this evidence?', ['One farm and one year is too little data to generalise', 'The GM yield is lower', 'Yield cannot be measured', 'GM crops cannot be compared'], 0, 'Repeat over many sites and years to judge whether the difference is reliable.'),
  mcq('q-sb-vs-ge', 'cp9', 'AO2', 1, ['4.6.2.3', '4.6.2.4'], 'A farmer wants wheat that resists a fungus. No wheat plants have any resistance, but a wild grass does. Which method could work and why?', ['Genetic engineering, because the gene can be moved from the grass; selective breeding needs existing variation in the wheat', 'Selective breeding, because it creates new genes', 'Cloning, because clones resist disease', 'Neither method can change wheat'], 0, 'Selective breeding can only select from existing variation.', { misconceptions: ['M26'] }),
  mcq('q-breed-plateau', 'cp9', 'AO3', 2, ['4.6.2.3'], 'In the breeding simulator, mean resistance rises quickly for 6 generations and then levels off. Which is the best explanation?', ['Most plants now carry the resistance alleles, so there is little variation left to select from', 'The plants have stopped reproducing', 'Selective breeding creates new alleles only in early generations', 'The environment has become warmer'], 0, 'Selection can only act on existing variation; once most plants share the alleles, there is little left to select.', { misconceptions: ['M26'] }),
  mcq('q-tissue-culture', 'cp9', 'AO1', 1, ['4.6.2.5'], 'Why is tissue culture important?', ['It preserves rare plant species and is used commercially in nurseries', 'It produces genetically varied plants', 'It is used to clone animals', 'It adds new genes to plants'], 0, 'Tissue culture grows identical new plants from small groups of cells.', SEP),
  mcq('q-cutting-apply', 'cp9', 'AO2', 1, ['4.6.2.5'], 'A gardener wants 30 plants identical to a prize rose, cheaply and without a laboratory. Which method is best?', ['Taking cuttings', 'Sowing seeds from the rose', 'Embryo transplants', 'Genetic engineering'], 0, 'Cuttings are a simple, older method used by gardeners to make many identical plants.', SEP),
  mcq('q-embryo-transplant', 'cp9', 'AO1', 1, ['4.6.2.5'], 'In embryo transplants, cells are split apart from a developing embryo…', ['before they become specialised, then transplanted into host mothers', 'after birth', 'and fused with sperm', 'and given an electric shock to change their genes'], 0, 'The identical embryos are transplanted into host mothers.', SEP),
  mcq('q-clone-identical', 'cp9', 'AO2', 1, ['4.6.2.5'], 'In adult cell cloning, a skin-cell nucleus from sheep A is put into an empty egg from sheep B, and the embryo is carried by sheep C. The lamb is genetically identical to…', ['sheep A', 'sheep B', 'sheep C', 'all three equally'], 0, 'The nuclear DNA comes from the body cell donor (A). (A tiny amount of DNA in the egg’s mitochondria comes from B — beyond GCSE.)', { ...SEP, misconceptions: ['M27'] }),
  mcq('q-electric-shock', 'cp9', 'AO1', 1, ['4.6.2.5'], 'In adult cell cloning, what is the electric shock for?', ['To stimulate the egg cell to divide to form an embryo', 'To remove the nucleus', 'To kill bacteria', 'To fuse two sperm'], 0, 'An electric shock stimulates the egg cell to divide; the embryo is then inserted into the womb of an adult female.', SEP),
  mcq('q-mendel-not', 'cp9', 'AO3', 1, ['4.6.3.3'], 'Why was the importance of Mendel’s work not recognised until after his death?', ['Chromosomes, genes and DNA were unknown, so there was no mechanism to explain his “units”', 'He did not publish anything', 'His results did not show any pattern', 'He worked on animals, not plants'], 0, 'Only after chromosomes were observed (late 19th century) did scientists see that they behaved like Mendel’s units.', SEP),
  mcq('q-history-order', 'cp9', 'AO1', 1, ['4.6.3.3'], 'Which is the correct order of discoveries?', ['Mendel’s breeding experiments → chromosomes seen in cell division → genes linked to chromosomes → DNA structure', 'DNA structure → Mendel → chromosomes → genes', 'Chromosomes → DNA structure → Mendel → genes', 'Genes → Mendel → DNA structure → chromosomes'], 0, 'Mid-19th century; late 19th; early 20th; mid-20th century.', SEP)
];

export const EXTENDED = [
  {
    id: 'er-meiosis', title: 'Meiosis and fertilisation', marks: 6, ao: { AO1: 4, AO2: 2 }, command: 'Explain', spec: ['4.6.1.2', '4.6.1.1'],
    question: 'Explain how meiosis and fertilisation keep the chromosome number constant from one generation to the next, and how they produce variation. Use humans as your example.',
    guidance: '“Explain” means give reasons. Link each step to its effect on chromosome number or variation.',
    plan: ['Body cells: 46 (23 pairs)', 'DNA copied, two divisions, four gametes', 'Each gamete 23 (one of each pair)', 'Gametes genetically different', 'Fertilisation 23 + 23 = 46', 'Zygote → mitosis → embryo'],
    indicative: [
      'Human body cells have 46 chromosomes in 23 pairs.',
      'Before meiosis the genetic information (DNA) is copied.',
      'The cell divides twice to form four gametes.',
      'Each gamete has a single set of 23 chromosomes, one from each pair — the number is halved.',
      'Chromosomes are shared randomly, so all gametes are genetically different.',
      'At fertilisation a sperm and egg fuse: 23 + 23 = 46, restoring the full number.',
      'Which sperm fertilises which egg is random, mixing genetic information from two parents, so offspring vary.',
      'The zygote divides by mitosis; cells later differentiate.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Clear, linked explanation of halving in meiosis, restoration at fertilisation, and at least two sources of variation, with correct numbers.' },
      { level: 2, marks: '3–4', descriptor: 'Describes halving and restoration, with some reference to variation; links may be incomplete or numbers missing.' },
      { level: 1, marks: '1–2', descriptor: 'Simple relevant statements, e.g. “gametes have half the chromosomes”.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Human body cells contain 46 chromosomes arranged in 23 pairs. To make gametes, a cell first copies its DNA and then divides twice by meiosis, forming four cells. Each gamete receives just one chromosome from each pair, so it has a single set of 23 chromosomes: meiosis halves the number. Because the chromosomes of each pair are shared out randomly, every gamete has a different combination, so all the gametes are genetically different. At fertilisation a sperm (23) fuses with an egg (23) to give a zygote with 46 chromosomes, restoring the normal number, so the number stays the same in each generation. Any sperm can fertilise any egg, so the offspring get a new mixture of genetic information from two parents, which produces variation. The zygote then divides by mitosis, and as the embryo develops its cells differentiate.',
    misconceptions: ['Saying meiosis makes two cells', 'Saying gametes have 46 chromosomes or 23 pairs', 'Saying the zygote divides by meiosis']
  },
  {
    id: 'er-protein', title: 'From gene to protein', marks: 6, ao: { AO1: 4, AO2: 2 }, command: 'Describe', spec: ['4.6.1.5'], tier: 'H', sep: true,
    question: 'Describe how a cell uses the information in a gene to make a protein, and explain why the order of bases matters.',
    guidance: '“Describe” means give an account in order. Higher Tier: you need the template, ribosome, carrier molecules and folding.',
    plan: ['Gene = base sequence in DNA', 'Template copy leaves nucleus', 'Ribosome reads template', 'Carriers bring amino acids (triplets)', 'Chain completes and folds', 'Shape → function'],
    indicative: [
      'A gene is a section of DNA; its sequence of bases codes for the protein.',
      'A template copy of the gene is made in the nucleus and moves to a ribosome in the cytoplasm.',
      'The ribosome reads the template; each triplet of bases codes for one amino acid.',
      'Carrier molecules bring specific amino acids to the ribosome in the correct order.',
      'The amino acids are joined to form a chain.',
      'When complete, the chain folds into a unique shape.',
      'The shape lets the protein do its job (e.g. enzyme active site, hormone, collagen).',
      'Changing the base order changes the amino acid order and may change the shape and function.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Full, correctly sequenced description including template, ribosome, carriers and folding, with a clear link from base order to protein shape and function.' },
      { level: 2, marks: '3–4', descriptor: 'Most steps in order; the link between base order and amino acid order is stated but not developed.' },
      { level: 1, marks: '1–2', descriptor: 'Some relevant points, e.g. “bases code for amino acids”, not in a sequence.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'The gene is a section of DNA in the nucleus. A template copy of the gene’s base sequence is made and travels out of the nucleus to a ribosome in the cytoplasm; the DNA itself stays in the nucleus. The ribosome reads the template three bases at a time; each triplet codes for a particular amino acid. Carrier molecules bring the specific amino acids to the ribosome in the correct order, and the amino acids are joined into a chain. When the chain is complete it folds into a unique shape, which allows the protein to do its job — for example as an enzyme whose active site fits its substrate. Because the order of bases sets the order of amino acids, and the order of amino acids decides how the chain folds, a change in base order can change the shape of the protein and stop it working.',
    misconceptions: ['Saying the ribosome works inside the nucleus on the DNA', 'Saying each base codes for one amino acid', 'Saying genes are made of protein']
  },
  {
    id: 'er-cf', title: 'Cystic fibrosis in a family', marks: 6, ao: { AO1: 2, AO2: 3, AO3: 1 }, command: 'Explain', spec: ['4.6.1.6', '4.6.1.7'],
    question: 'Ana and Ben do not have cystic fibrosis, but their first child does. Explain how this happened and work out the probability that their next child will have cystic fibrosis. Use a Punnett square.',
    guidance: 'Define your allele symbols. Show gametes, all four offspring genotypes and the probability.',
    plan: ['F = normal (dominant), f = CF (recessive)', 'Child ff, so each parent passed f', 'Parents unaffected, so Ff (carriers)', 'Punnett square: FF Ff Ff ff', 'Probability 1/4 = 0.25 = 25%', 'Same chance each child'],
    indicative: [
      'CF is caused by a recessive allele (f); the dominant allele (F) gives normal membranes.',
      'The child is ff, so must have received one f from each parent.',
      'The parents are unaffected, so each must have one F: both are Ff carriers.',
      'Gametes from each parent: F or f.',
      'Offspring genotypes: FF, Ff, Ff, ff (1 : 2 : 1).',
      'Probability of ff (CF) = 1 in 4 = 0.25 = 25%.',
      'Each child is an independent event, so the chance is 0.25 for every child, whatever happened before.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Correct deduction of both parents’ genotypes with reasoning, a complete Punnett square, and the correct probability with an independence comment.' },
      { level: 2, marks: '3–4', descriptor: 'Parents identified as carriers and a mostly correct Punnett square; probability given but reasoning incomplete.' },
      { level: 1, marks: '1–2', descriptor: 'Some correct terms or a partial Punnett square.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Cystic fibrosis is caused by a recessive allele, f; the dominant allele F codes for the working membrane protein. The child has CF, so their genotype must be ff, which means they received an f allele from each parent. Ana and Ben do not have CF, so each must also have an F allele: they are both heterozygous carriers, Ff. Each parent makes gametes carrying F or f. In a Punnett square the offspring are FF, Ff, Ff and ff. Only ff has CF, so the probability of the next child having CF is 1 in 4, which is 0.25 or 25%. This chance is the same for every child, because each fertilisation is a separate random event; having one affected child does not change it.',
    misconceptions: ['Saying the parents must have CF', 'Saying the next child cannot have CF because one already does', 'Using F for CF']
  },
  {
    id: 'er-screening', title: 'Embryo screening', marks: 6, ao: { AO1: 1, AO2: 2, AO3: 3 }, command: 'Evaluate', spec: ['4.6.1.7'],
    question: 'Two carriers of cystic fibrosis are considering IVF with embryo screening, so that only embryos without two CF alleles are implanted. Evaluate the use of embryo screening in this situation. Give a conclusion.',
    guidance: '“Evaluate” means weigh up points for and against, using information, and give a justified judgement.',
    plan: ['What screening does', 'For: avoids a life-limiting disorder', 'For: economic (treatment costs)', 'Against: embryos destroyed; ethical views', 'Against: cost, possible errors; worries about choosing other characteristics', 'Conclusion with reason'],
    indicative: [
      'Cells are removed from an early embryo and tested for the CF alleles.',
      'For: the child will not have CF, avoiding suffering and a shortened life.',
      'For: avoids the long-term cost of treatment and care.',
      'For: parents can make an informed choice.',
      'Against: unused embryos (including ff and carriers) may be destroyed; some people believe this is wrong.',
      'Against: the procedure is expensive and IVF may not succeed; there may be risks to the embryo.',
      'Against: concern that screening could later be used to choose non-medical characteristics.',
      'Conclusion that weighs these and gives a reason.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Balanced evaluation with at least two developed points on each side, covering ethical and economic issues, and a justified conclusion.' },
      { level: 2, marks: '3–4', descriptor: 'Points on both sides with some development; conclusion may be unjustified.' },
      { level: 1, marks: '1–2', descriptor: 'One-sided or simple points, e.g. “it is wrong”.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Embryo screening involves taking a cell from each early embryo and testing it for the CF alleles. In favour, the couple could make sure their child does not have cystic fibrosis, avoiding years of treatment, damaged lungs and a shortened life expectancy. There are also economic benefits, because lifelong treatment and care are costly. Against this, embryos found to have two CF alleles would not be used and might be destroyed, which some people believe is wrong because an embryo is a potential human life. The process is expensive, IVF does not always succeed, and there is a small risk to the embryo. Some people also worry that screening could lead to choosing embryos for characteristics that are not medical. Overall, I think screening is justified here because CF is a serious disorder and the parents are the ones making the choice, but it should be strictly regulated so that it is only used to avoid serious disorders.',
    misconceptions: ['Confusing screening with gene therapy or genetic engineering', 'Giving no conclusion', 'Treating opinion as fact']
  },
  {
    id: 'er-variation', title: 'Genes and environment', marks: 4, ao: { AO2: 2, AO3: 2 }, command: 'Explain', spec: ['4.6.2.1'],
    question: 'A student grew cuttings from one plant in sunlight and in shade, and seedlings from many parents in sunlight. The seedlings varied more in height than either group of cuttings, and the shaded cuttings were shorter on average. Explain what these results show about the causes of variation.',
    guidance: 'Use the data. Compare like with like: which groups differ only in genes, and which only in environment?',
    plan: ['Cuttings = clones, same genes', 'Sun vs shade differ → environment', 'Seedlings different genes, same environment', 'More spread → genetic variation', 'Phenotype = genes + environment'],
    indicative: [
      'Cuttings are clones, so they have identical genes.',
      'Differences between sun and shade cuttings must be caused by the environment.',
      'Seedlings have different genes but the same conditions, so their extra spread shows genetic variation.',
      'Height is affected by both genes and the environment (and many genes).',
      'Variation within each clone group shows some environmental variation even in one condition.'
    ],
    levels: [
      { level: 2, marks: '3–4', descriptor: 'Correctly links each comparison to genetic or environmental causes and concludes that both contribute.' },
      { level: 1, marks: '1–2', descriptor: 'Identifies one cause with some reference to the data.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'The cuttings all came from one plant, so they are clones with identical genes. The cuttings in shade were shorter on average than those in sunlight, probably because less light meant less photosynthesis, so this difference must have been caused by the environment. The seedlings came from many parents, so they have different genes, but they were grown in the same conditions as the sun cuttings. Because the seedlings varied more, the extra variation must be genetic. So height is affected by both genes and the environment. Even within one group of cuttings the heights varied a little, which shows that small differences in conditions also matter.',
    misconceptions: ['Saying clones should be exactly the same height', 'Saying all variation is genetic']
  },
  {
    id: 'er-mutation', title: 'Mutation and enzyme function', marks: 6, ao: { AO1: 2, AO2: 3, AO3: 1 }, command: 'Explain', spec: ['4.6.1.5', '4.6.2.1'], tier: 'H', sep: true,
    question: 'In the mutation lab, three different single-base changes were made to the gene for an enzyme. Mutation 1 had no effect. Mutation 2 changed one amino acid far from the active site, and the enzyme still worked. Mutation 3 changed one amino acid in the active site, and the substrate no longer fitted. Explain these results.',
    guidance: 'Use the ideas of triplets, amino acid order, folding and the active site.',
    plan: ['Triplet codes for amino acid', 'Mutation 1: same amino acid', 'Mutation 2: small change, shape mostly same', 'Mutation 3: active site shape changes', 'Substrate no longer fits', 'Most mutations have little effect'],
    indicative: [
      'Each triplet of bases codes for one amino acid.',
      'Mutation 1: the new triplet codes for the same amino acid (or no change to the protein), so the protein is unchanged.',
      'Mutation 2: one amino acid changes, but the protein still folds into nearly the same shape, so function is unchanged.',
      'Mutation 3: the changed amino acid alters the shape of the active site.',
      'The substrate no longer fits the active site, so the enzyme cannot catalyse the reaction.',
      'This matches the idea that most mutations do not alter the protein or only slightly, and a few change its shape and function.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'All three results explained with clear links from base change to amino acid, shape and function.' },
      { level: 2, marks: '3–4', descriptor: 'Two results explained, or all three with weak links.' },
      { level: 1, marks: '1–2', descriptor: 'Simple statements, e.g. “mutation 3 changed the shape”.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Each triplet of bases in the gene codes for one amino acid. In mutation 1, the changed triplet still coded for the same amino acid, so the amino acid sequence, the folding and the shape of the enzyme were unchanged and it still worked. In mutation 2, one amino acid was different, but it was far from the active site, so the chain still folded into almost the same shape and the enzyme still worked. In mutation 3, the changed amino acid was in the active site, so the shape of the active site changed. The substrate no longer fitted, so the enzyme could not catalyse its reaction. This fits the idea that most mutations do not alter the protein, or only alter it slightly, and only a few change its shape enough to change its function.',
    misconceptions: ['Saying every mutation stops the enzyme working', 'Saying the substrate changes shape']
  },
  {
    id: 'er-ge-insulin', title: 'Making human insulin', marks: 6, ao: { AO1: 4, AO2: 2 }, command: 'Describe', spec: ['4.6.2.4'], tier: 'H',
    question: 'Describe how bacteria can be genetically engineered to make human insulin, and explain one benefit of this compared with older sources of insulin.',
    guidance: 'Higher Tier: name the enzymes’ role, the vector and the transfer. Then give a reasoned benefit.',
    plan: ['Enzymes cut out human insulin gene', 'Plasmid cut with same enzymes', 'Gene inserted into plasmid (vector)', 'Plasmid into bacteria', 'Bacteria multiply in fermenter, make insulin', 'Benefit'],
    indicative: [
      'Enzymes are used to isolate (cut out) the human insulin gene.',
      'A bacterial plasmid is cut open with the same enzymes (beyond GCSE: matching sticky ends).',
      'The gene is inserted into the plasmid, which acts as a vector (another enzyme joins them).',
      'The plasmid is taken up by bacteria.',
      'The bacteria reproduce rapidly in a fermenter; each copy makes human insulin.',
      'The insulin is extracted and purified.',
      'Benefit: large amounts of human insulin made quickly and cheaply, with no need for animal pancreases, and identical to human insulin.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Complete, correctly ordered description using vector/plasmid and enzymes, with a clearly explained benefit.' },
      { level: 2, marks: '3–4', descriptor: 'Main steps with some omissions; benefit stated.' },
      { level: 1, marks: '1–2', descriptor: 'Some relevant points, e.g. “put the gene in bacteria”.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'First, enzymes are used to cut the human insulin gene out of human DNA. The same enzymes cut open a bacterial plasmid, which will act as the vector. The insulin gene is inserted into the plasmid, and another enzyme joins the DNA together. The recombinant plasmid is then taken up by bacterial cells. The bacteria are grown in a fermenter, where they reproduce rapidly; every new bacterium contains the gene and makes human insulin, which is extracted and purified. A benefit is that large quantities of insulin can be produced quickly and reliably, and because it is human insulin it is less likely to cause problems than insulin taken from animal pancreases, which was used before.',
    misconceptions: ['Saying the insulin is grown in the plasmid without bacteria', 'Saying bacteria are cloned human cells']
  },
  {
    id: 'er-sb-ge', title: 'Selective breeding or genetic engineering?', marks: 6, ao: { AO1: 2, AO2: 2, AO3: 2 }, command: 'Compare', spec: ['4.6.2.3', '4.6.2.4'],
    question: 'Compare selective breeding and genetic engineering as ways of producing a disease-resistant crop. Include benefits and risks of each.',
    guidance: '“Compare” means give similarities and differences. Use linking words such as “whereas” and “both”.',
    plan: ['Both: humans change characteristics', 'SB: existing variation, many generations', 'GE: gene from another organism, faster', 'SB risk: inbreeding, lost variation', 'GE risks: wild populations, unknown long-term effects, objections', 'Judgement'],
    indicative: [
      'Both are ways that humans change the characteristics of an organism.',
      'Selective breeding chooses parents with existing resistance and breeds them over many generations.',
      'Genetic engineering inserts a resistance gene from another organism, so it can add a characteristic that the species did not have.',
      'Genetic engineering is faster: one generation rather than many.',
      'Selective breeding risks inbreeding and loss of variation, making crops prone to other diseases.',
      'GM crops: concerns about effects on wild flowers and insects and long-term effects of eating them; some people object.',
      'Selective breeding is widely accepted and has been used for thousands of years.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'A detailed comparison with similarities and differences, and at least one benefit and one risk for each method.' },
      { level: 2, marks: '3–4', descriptor: 'Describes both methods with some comparison and some benefits or risks.' },
      { level: 1, marks: '1–2', descriptor: 'Describes one method, or simple unconnected statements.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'Both methods allow humans to produce crops with useful characteristics. In selective breeding, farmers choose plants that already show some resistance and breed them, then breed the most resistant offspring, over many generations. Whereas selective breeding can only use variation that already exists in the crop, genetic engineering can insert a resistance gene taken from a different organism, so it can produce a characteristic the crop never had, and it is much faster. Selective breeding has been used for thousands of years and is widely accepted, but it can lead to inbreeding, which reduces variation and can leave the crop prone to other diseases. GM crops generally increase yields, but some people are concerned about effects on populations of wild flowers and insects and that the long-term effects of eating GM crops have not been fully explored, and some people object to them. Selective breeding is slower and limited; genetic engineering is faster and more precise but more controversial.',
    misconceptions: ['Saying selective breeding creates new genes', 'Confusing genetic engineering with cloning']
  },
  {
    id: 'er-cloning', title: 'Cloning animals', marks: 6, ao: { AO1: 2, AO2: 2, AO3: 2 }, command: 'Describe and evaluate', spec: ['4.6.2.5'], sep: true,
    question: 'Describe how adult cell cloning is carried out, and evaluate its use in agriculture.',
    guidance: 'First describe the steps in order. Then give benefits and risks, and a judgement.',
    plan: ['Remove nucleus from unfertilised egg', 'Insert nucleus from adult body cell', 'Electric shock → divides', 'Embryo into host female', 'Benefits', 'Risks and objections', 'Judgement'],
    indicative: [
      'The nucleus is removed from an unfertilised egg cell.',
      'The nucleus from an adult body cell, such as a skin cell, is inserted into the egg.',
      'An electric shock stimulates the egg to divide to form an embryo.',
      'The embryo is inserted into the womb of an adult female; it is genetically identical to the body cell donor.',
      'Benefit: copies animals with valuable characteristics (e.g. high milk yield) quickly.',
      'Benefit: can help preserve rare animals.',
      'Risk: reduced genetic variation, so a disease could affect all the clones.',
      'Risk: low success rate; cloned animals may have health problems; ethical objections.'
    ],
    levels: [
      { level: 3, marks: '5–6', descriptor: 'Accurate, ordered description and a balanced evaluation with a justified conclusion.' },
      { level: 2, marks: '3–4', descriptor: 'Mostly correct description and at least one benefit and one risk.' },
      { level: 1, marks: '1–2', descriptor: 'Some steps or simple points about cloning.' },
      { level: 0, marks: '0', descriptor: 'No relevant content.' }
    ],
    model: 'First, the nucleus is removed from an unfertilised egg cell. The nucleus from an adult body cell, such as a skin cell, of the animal to be cloned is then inserted into the empty egg. An electric shock stimulates the egg cell to divide to form an embryo, which contains the same genetic information as the adult body cell. When the embryo has developed into a ball of cells, it is inserted into the womb of an adult female to continue its development. In agriculture, this means a farmer can produce copies of an animal with very valuable characteristics, such as high milk yield, without waiting for selective breeding, and it could help save rare breeds. However, the clones all have the same genes, so a single disease could affect them all, and the success rate is low, with some cloned animals having health problems. Some people object on ethical grounds. I think cloning is useful for a small number of very valuable animals but should not replace breeding, because a population needs genetic variation.',
    misconceptions: ['Saying the clone is identical to the egg donor or host', 'Confusing adult cell cloning with embryo transplants']
  }
];

export function questionById(id) { return QUESTIONS.find(q => q.id === id) || EXTENDED.find(e => e.id === id); }
/** Is this question shown on this pathway? */
export function questionTierOk(q, pathway) { return q.tier === 'A' ? pathway === 'advanced' : q.tier !== 'H' || pathway === 'higher' || pathway === 'advanced'; }
/** Checkpoint challenge: the first five GCSE items for the tier (Advanced Exploration items are never part of it). */
export function challengeFor(cp, pathway = 'foundation') {
  return QUESTIONS.filter(q => q.cp === cp && q.tier !== 'A' && (pathway === 'higher' || pathway === 'advanced' || q.tier !== 'H')).slice(0, 5);
}
export function aoSummary(list = QUESTIONS) {
  const t = { AO1: 0, AO2: 0, AO3: 0 };
  for (const q of list) t[q.ao] += q.marks;
  for (const e of EXTENDED) for (const [k, v] of Object.entries(e.ao)) t[k] += v;
  return t;
}
