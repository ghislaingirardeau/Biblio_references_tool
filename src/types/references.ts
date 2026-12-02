export interface ReferenceDetails {
  type: string;
  label: string;
  description: string;
  template?: any;
}

export interface References {
  books?: ReferenceDetails;
  articles?: ReferenceDetails;
  web?: ReferenceDetails;
  bookChapter?: ReferenceDetails;
  conferencePaper?: ReferenceDetails;
  dissertation?: ReferenceDetails;
  report?: ReferenceDetails;
  legislation?: ReferenceDetails;
}

export type ReferencesType = readonly [
  'books',
  'articles',
  'web',
  'bookChapter',
  'conferencePaper',
  'dissertation',
  'report',
  'legislation',
];

export interface webQuote {
  text?: string;
  hostname: string;
  href: string;
  image?: string;
}

export interface Quote {
  id: string | null;
  page?: string;
  content?: string;
  tag?: string[] | null;
  reference_id: string | null;
  project_id: string | null;
  fromType: null | keyof References;
  imageUrl?: string;
  publicId?: string;
  processBy?: string | undefined;
}

export interface Authors {
  firstname: string;
  lastname: string;
}

export interface BibliographicEntry {
  id: string | null;
  project_id: string | null;
  title: string;
  type: null | keyof References;
  tags?: string[];
  subtitle?: string;
  authors?: Authors[];
  ['main-title']?: string;
  ['main-authors']?: Authors[];
  publisher?: string;
  journal?: string;
  description?: string;
  siteName?: string;
  hostname?: string;
  date?: string;
  page?: string;
  pages?: string;
  language?: string;
  URL?: string;
  imageLinks?: { thumbnail: string };
  quotes?: Quote[];
  volume?: string;
  issue?: string;
  DOI?: string;
  name?: string;
  location?: string;
  source?: string;
  institution?: string;
  degree?: string;
  accessDate?: string;
  version?: string;
  status?: 'unpublished' | 'in review' | 'in press';
  event?: string;
}
