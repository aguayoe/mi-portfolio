export const personLd = {
  '@type': 'Person',
  '@id': 'https://aguayoe.github.io/mi-portfolio/#person',
  name: 'Elena Aguayo',
  jobTitle: 'Técnico I+D',
  description: 'Técnico I+D en el CCHS-CSIC. Datos FAIR, modelado semántico, ontologías y sistemas RAG para Humanidades Digitales y biodiversidad.',
  url: 'https://aguayoe.github.io/mi-portfolio/',
  image: 'https://aguayoe.github.io/mi-portfolio/avatar.webp',
  worksFor: { '@type': 'Organization', name: 'Centro de Ciencias Humanas y Sociales (CCHS-CSIC)' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Universidad de Castilla-La Mancha (UCLM)' },
    { '@type': 'CollegeOrUniversity', name: 'Universidad Autónoma de Madrid (UAM)' },
    { '@type': 'CollegeOrUniversity', name: 'Universidad de Murcia' },
  ],
  knowsAbout: ['FAIR data', 'Interoperabilidad', 'Ontologías', 'Modelado semántico', 'ETL', 'Ciencia abierta', 'Infraestructuras de Datos Espaciales', 'RAG', 'Python', 'R', 'SQL', 'Bash', 'Docker', 'SPARQL', 'OWL', 'Humanidades Digitales', 'Ingeniería de ontologías'],
  sameAs: [
    'https://github.com/aguayoe',
    'https://www.linkedin.com/in/elenaguayo/',
    'https://orcid.org/0009-0005-8143-0428',
    'https://scholar.google.com/citations?user=sicaUKgAAAAJ&hl=es',
  ],
};

export const scholarlyArticleLd = {
  '@type': 'ScholarlyArticle',
  name: 'The FLAIR-GG federated network of FAIR germplasm data resources',
  author: { '@id': 'https://aguayoe.github.io/mi-portfolio/#person' },
  isPartOf: { '@type': 'Periodical', name: 'Scientific Data' },
  sameAs: 'https://www.nature.com/articles/s41597-024-04243-7',
};

export const graphLd = {
  '@context': 'https://schema.org',
  '@graph': [personLd, scholarlyArticleLd],
};
