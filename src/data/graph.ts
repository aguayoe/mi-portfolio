// Knowledge graph of Elena's trajectory: nodes and predicates, bilingual.
// Same data feeds the 3D graph (three.js / 3d-force-graph) and its accessible text list.

export type GraphNodeType = 'person' | 'project' | 'pub' | 'org' | 'skill';
export type Locale = 'es' | 'en';

export interface GraphNode {
  id: string;
  type: GraphNodeType;
  label: Record<Locale, string>;
  desc: Record<Locale, string>;
  /** Optional short label for the permanent 3D label. */
  short?: Record<Locale, string>;
  href?: string;
}

type LinkTuple = [from: string, to: string, pred: Record<Locale, string>];

export const graphNodes: GraphNode[] = [
  { id: 'elena', type: 'person', label: { es: 'Elena Aguayo', en: 'Elena Aguayo' }, desc: { es: 'Técnico I+D en CCHS-CSIC. Datos FAIR, ciencia abierta y Humanidades Digitales.', en: 'R&D Technician at CCHS-CSIC. FAIR data, open science and Digital Humanities.' }, href: '#sobre-mi' },
  { id: 'p-plat', type: 'project', label: { es: 'Plataforma de Conocimiento Abierto', en: 'Open Knowledge Platform' }, desc: { es: 'Transformación de recursos de Humanidades Digitales hacia una plataforma de conocimiento abierto, con foco en interoperabilidad, gobernanza y reutilización.', en: 'Transforming Digital Humanities resources into an open knowledge platform focused on interoperability, governance and reuse.' }, href: '#proyectos' , short: { es: 'Plataforma abierta', en: 'Open platform' }, },
  { id: 'p-onto', type: 'project', label: { es: 'Ontología del objeto arqueológico', en: 'Archaeological object ontology' }, desc: { es: 'Generación de una ontología OWL del objeto arqueológico guiada por LLMs a partir de preguntas de competencia, alineada con CIDOC-CRM/CRMarchaeo, PROV-O, GeoSPARQL y OWL-Time.', en: 'LLM-guided generation of an OWL ontology of the archaeological object from competency questions, aligned with CIDOC-CRM/CRMarchaeo, PROV-O, GeoSPARQL and OWL-Time.' }, href: '#proyectos', short: { es: 'Ontología', en: 'Ontology' } },
  { id: 'p-rag', type: 'project', label: { es: 'Sistema RAG arqueológico', en: 'Archaeological RAG system' }, desc: { es: 'RAG sobre un corpus de 525 PDFs de IDEArq con Weaviate, LangChain/LangGraph y evaluación con RAGAs.', en: 'RAG over a 525-PDF corpus from IDEArq with Weaviate, LangChain/LangGraph and evaluation with RAGAs.' }, href: '#proyectos' , short: { es: 'RAG arqueológico', en: 'Archaeological RAG' }, },
  { id: 'p-fair', type: 'project', label: { es: 'FAIRificación de germoplasma', en: 'Germplasm FAIRification' }, desc: { es: 'Mapeo a ontologías y transformación a RDF con YARRRML para el Banco de Germoplasma BGV-UPM.', en: 'Ontology mapping and RDF transformation with YARRRML for the BGV-UPM Germplasm Bank.' }, href: '#proyectos' , short: { es: 'FAIRificación', en: 'FAIRification' }, },
  { id: 'pub-flair', type: 'pub', label: { es: 'FLAIR-GG · Scientific Data', en: 'FLAIR-GG · Scientific Data' }, desc: { es: 'The FLAIR-GG federated network of FAIR germplasm data resources (Nature Portfolio).', en: 'The FLAIR-GG federated network of FAIR germplasm data resources (Nature Portfolio).' }, href: '#publicaciones' , short: { es: 'FLAIR-GG', en: 'FLAIR-GG' }, },
  { id: 't-diff', type: 'pub', label: { es: 'Difusión del RAG', en: 'RAG dissemination' }, desc: { es: 'Ponencias y pósteres sobre el sistema RAG: JIIDE 2025 y 2026, seminario BADDO, workshop CLARIAH-CM, Escuela de Verano del CSIC y encuentro ArchaeologyHub (2025–2026).', en: 'Talks and posters on the RAG system: JIIDE 2025 and 2026, BADDO seminar, CLARIAH-CM workshop, CSIC Summer School and ArchaeologyHub meeting (2025–2026).' }, href: '#eventos' },
  { id: 'cchs', type: 'org', label: { es: 'CCHS-CSIC', en: 'CCHS-CSIC' }, desc: { es: 'Centro de Ciencias Humanas y Sociales. Técnico I+D desde dic. 2024.', en: 'Centre for Human and Social Sciences. R&D Technician since Dec 2024.' }, href: '#trayectoria' },
  { id: 'cbgp', type: 'org', label: { es: 'CBGP (UPM-INIA-CSIC)', en: 'CBGP (UPM-INIA-CSIC)' }, desc: { es: 'Associate Scientist, sept. 2023 – ago. 2024.', en: 'Associate Scientist, Sep 2023 – Aug 2024.' }, href: '#trayectoria' },
  { id: 'bgv', type: 'org', label: { es: 'BGV-UPM', en: 'BGV-UPM' }, desc: { es: 'Banco de Germoplasma César Gómez-Campo.', en: 'César Gómez-Campo Germplasm Bank.' }, href: '#proyectos' },
  { id: 'idearq', type: 'org', label: { es: 'IDEArq', en: 'IDEArq' }, desc: { es: 'Fuente del corpus arqueológico del sistema RAG.', en: 'Source of the RAG system archaeological corpus.' }, href: '#proyectos' },
  { id: 'uclm', type: 'org', label: { es: 'UCLM', en: 'UCLM' }, desc: { es: 'Máster en Ciencia de Datos e Ingeniería de Datos en la Nube (2024–2025).', en: "Master's in Data Science and Cloud Data Engineering (2024–2025)." }, href: '#formacion' },
  { id: 'uam', type: 'org', label: { es: 'UAM', en: 'UAM' }, desc: { es: 'Máster en Bioinformática y Biología Computacional (2022–2024).', en: "Master's in Bioinformatics and Computational Biology (2022–2024)." }, href: '#formacion' },
  { id: 'umu', type: 'org', label: { es: 'Universidad de Murcia', en: 'University of Murcia' }, desc: { es: 'Grado en Biotecnología (2015–2019).', en: "Bachelor's in Biotechnology (2015–2019)." }, href: '#formacion' },
  { id: 'fair', type: 'skill', label: { es: 'FAIR', en: 'FAIR' }, desc: { es: 'Datos encontrables, accesibles, interoperables y reutilizables.', en: 'Findable, accessible, interoperable and reusable data.' } },
  { id: 'interop', type: 'skill', label: { es: 'Interoperabilidad', en: 'Interoperability' }, desc: { es: 'Competencia principal.', en: 'Core skill.' } },
  { id: 'rdf', type: 'skill', label: { es: 'RDF', en: 'RDF' }, desc: { es: 'Modelo de datos enlazados.', en: 'Linked data model.' } },
  { id: 'onto', type: 'skill', label: { es: 'Ontologías', en: 'Ontologies' }, desc: { es: 'Modelado semántico.', en: 'Semantic modelling.' } },
  { id: 'yarrrml', type: 'skill', label: { es: 'YARRRML', en: 'YARRRML' }, desc: { es: 'Mapeos declarativos a RDF.', en: 'Declarative mappings to RDF.' } },
  { id: 'miappe', type: 'skill', label: { es: 'MIAPPE', en: 'MIAPPE' }, desc: { es: 'Estándar de metadatos para experimentos de fenotipado.', en: 'Metadata standard for phenotyping experiments.' } },
  { id: 'ide', type: 'skill', label: { es: 'IDE', en: 'SDI' }, desc: { es: 'Infraestructuras de Datos Espaciales.', en: 'Spatial Data Infrastructures.' } },
  { id: 'weaviate', type: 'skill', label: { es: 'Weaviate', en: 'Weaviate' }, desc: { es: 'Base de datos vectorial.', en: 'Vector database.' } },
  { id: 'langchain', type: 'skill', label: { es: 'LangChain', en: 'LangChain' }, desc: { es: 'Orquestación de LLM.', en: 'LLM orchestration.' } },
  { id: 'langgraph', type: 'skill', label: { es: 'LangGraph', en: 'LangGraph' }, desc: { es: 'Flujos de agentes con grafos.', en: 'Graph-based agent workflows.' } },
  { id: 'ragas', type: 'skill', label: { es: 'RAGAs', en: 'RAGAs' }, desc: { es: 'Evaluación de sistemas RAG.', en: 'Evaluation of RAG systems.' } },
  { id: 'sql', type: 'skill', label: { es: 'SQL', en: 'SQL' }, desc: { es: 'Lenguaje de consulta.', en: 'Query language.' } },
  { id: 'python', type: 'skill', label: { es: 'Python', en: 'Python' }, desc: { es: 'Lenguaje de programación.', en: 'Programming language.' } },
  { id: 'r', type: 'skill', label: { es: 'R', en: 'R' }, desc: { es: 'Lenguaje de programación.', en: 'Programming language.' } },
  { id: 'bash', type: 'skill', label: { es: 'Bash', en: 'Bash' }, desc: { es: 'Automatización.', en: 'Automation.' } },
  { id: 'cidoc', type: 'skill', label: { es: 'CIDOC-CRM', en: 'CIDOC-CRM' }, desc: { es: 'Modelo de referencia para patrimonio cultural (y su extensión CRMarchaeo).', en: 'Reference model for cultural heritage (and its CRMarchaeo extension).' } },
  { id: 'docker', type: 'skill', label: { es: 'Docker', en: 'Docker' }, desc: { es: 'Contenedores y entornos reproducibles.', en: 'Containers and reproducible environments.' } },
];

export const graphLinks: LinkTuple[] = [
  ['elena', 'cchs', { es: 'trabaja en', en: 'works at' }],
  ['elena', 'cbgp', { es: 'trabajó en', en: 'worked at' }],
  ['elena', 'uclm', { es: 'estudió en', en: 'studied at' }],
  ['elena', 'uam', { es: 'estudió en', en: 'studied at' }],
  ['elena', 'umu', { es: 'estudió en', en: 'studied at' }],
  ['elena', 'p-plat', { es: 'desarrolla', en: 'develops' }],
  ['elena', 'p-rag', { es: 'desarrolló', en: 'developed' }],
  ['elena', 'p-fair', { es: 'desarrolló', en: 'developed' }],
  ['elena', 'pub-flair', { es: 'es autora de', en: 'is author of' }],
  ['elena', 't-diff', { es: 'presenta', en: 'presents' }],
  ['elena', 'python', { es: 'programa en', en: 'codes in' }],
  ['elena', 'r', { es: 'programa en', en: 'codes in' }],
  ['p-plat', 'cchs', { es: 'se desarrolla en', en: 'is developed at' }],
  ['p-plat', 'sql', { es: 'usa', en: 'uses' }],
  ['p-plat', 'bash', { es: 'usa', en: 'uses' }],
  ['p-plat', 'interop', { es: 'aplica', en: 'applies' }],
  ['p-plat', 'p-onto', { es: 'incluye', en: 'includes' }],
  ['p-plat', 'p-rag', { es: 'incluye', en: 'includes' }],
  ['p-rag', 'idearq', { es: 'usa datos de', en: 'uses data from' }],
  ['p-rag', 'weaviate', { es: 'usa', en: 'uses' }],
  ['p-rag', 'langchain', { es: 'usa', en: 'uses' }],
  ['p-rag', 'langgraph', { es: 'usa', en: 'uses' }],
  ['p-rag', 'ragas', { es: 'se evalúa con', en: 'is evaluated with' }],
  ['p-rag', 'python', { es: 'usa', en: 'uses' }],
  ['p-fair', 'bgv', { es: 'aplicado a', en: 'applied to' }],
  ['p-fair', 'fair', { es: 'aplica', en: 'applies' }],
  ['p-fair', 'rdf', { es: 'produce', en: 'produces' }],
  ['p-fair', 'onto', { es: 'usa', en: 'uses' }],
  ['p-fair', 'yarrrml', { es: 'usa', en: 'uses' }],
  ['pub-flair', 'p-fair', { es: 'documenta', en: 'documents' }],
  ['pub-flair', 'fair', { es: 'trata sobre', en: 'is about' }],
  ['t-diff', 'ide', { es: 'trata sobre', en: 'is about' }],
  ['t-diff', 'p-rag', { es: 'difunde', en: 'disseminates' }],
  ['t-diff', 'p-onto', { es: 'incluye', en: 'includes' }],
  ['cbgp', 'miappe', { es: 'usa el estándar', en: 'uses the standard' }],
  ['fair', 'interop', { es: 'incluye', en: 'includes' }],
  ['rdf', 'onto', { es: 'se describe con', en: 'is described with' }],
  ['elena', 'docker', { es: 'usa', en: 'uses' }],
  ['elena', 'p-onto', { es: 'desarrolla', en: 'develops' }],
  ['p-onto', 'cchs', { es: 'se desarrolla en', en: 'is developed at' }],
  ['p-onto', 'onto', { es: 'produce', en: 'produces' }],
  ['p-onto', 'rdf', { es: 'usa', en: 'uses' }],
  ['p-onto', 'cidoc', { es: 'se alinea con', en: 'aligns with' }],
];
