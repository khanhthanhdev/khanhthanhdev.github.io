import { faGithub, faGoogleScholar, faLinkedin, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";

export const SITE_URL = "https://khanhthanhdev.github.io";

export const AUTHOR = {
  first: "Tran Khanh",
  last: "Thanh",
  name: "Tran Khanh Thanh",
  nativeName: "Trần Khánh Thành",
  image: `${SITE_URL}/assets/img/og-image.png`,
};

export const SOCIAL_LINKS = [
  { label: "Email", href: "mailto:thanhkt27507@gmail.com", icon: faEnvelope },
  { label: "GitHub", href: "https://github.com/khanhthanhdev", icon: faGithub },
  { label: "Google Scholar", href: "https://scholar.google.com/citations?user=n6rJ1zMAAAAJ", icon: faGoogleScholar },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/khanhthanhdev", icon: faLinkedin },
  { label: "X", href: "https://twitter.com/khanhthanhdev", icon: faXTwitter },
];

/** Pages the prototype does not have yet open on the live site. */
export const live = (path: string) => `${SITE_URL}${path}`;

export const NAV = [
  { label: "about", href: "/" },
  { label: "works", href: "/works/" },
  { label: "paper-read", href: live("/paper-read/") },
  { label: "cv", href: live("/cv/") },
];
