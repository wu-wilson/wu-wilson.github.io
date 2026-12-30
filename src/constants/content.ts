export interface LabelledLink {
  label: string;
  href: string;
}

const EMAIL = 'wilson.cui.wu@gmail.com';
export const OPENING_LINE = "hi, i'm wilson. i build things.";

export const PROJECTS = {
  krawly: { label: 'krawly', href: 'https://krawly.dev' },
  typurr: { label: 'typurr', href: 'https://typurr.dev' },
  parrot: { label: 'parrot', href: 'https://github.com/wu-wilson/parrot' },
} satisfies Record<string, LabelledLink>;

export const WORK_HISTORY: string[] = [
  '2026 capital one, senior associate swe',
  '2024 capital one, associate swe',
  '2023 capital one, swe intern',
  '2022 fidelity, swe intern',
  '2021 sikka software, swe intern',
];

export const CONTACT_LINKS: LabelledLink[] = [
  { label: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'github.com/wu-wilson', href: 'https://github.com/wu-wilson' },
  { label: 'linkedin.com/in/wils-wu', href: 'https://www.linkedin.com/in/wils-wu' },
];

export const RESUME: LabelledLink = { label: 'resume', href: '/resume.pdf' };
