/** A labelled link rendered on the page — inside a caption, or the corner resume link. */
interface CaptionLink {
  label: string;
  href: string;
}

const EMAIL = 'wilson.cui.wu@gmail.com';

export const PROJECTS = {
  krawly: { label: 'krawly', href: 'https://krawly.dev' },
  typurr: { label: 'typurr', href: 'https://typurr.dev' },
  parrot: { label: 'parrot', href: 'https://github.com/wu-wilson/parrot' },
} satisfies Record<string, CaptionLink>;

export const WORK_HISTORY: string[] = [
  '2026 capital one, senior associate swe',
  '2024 capital one, associate swe',
  '2023 capital one, swe intern',
  '2022 fidelity, swe intern',
  '2021 sikka software, swe intern',
];

export const CONTACT_LINKS: CaptionLink[] = [
  { label: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'github.com/wu-wilson', href: 'https://github.com/wu-wilson' },
  { label: 'linkedin.com/in/wils-wu', href: 'https://www.linkedin.com/in/wils-wu' },
];

export const RESUME: CaptionLink = { label: 'resume', href: '/resume.pdf' };
