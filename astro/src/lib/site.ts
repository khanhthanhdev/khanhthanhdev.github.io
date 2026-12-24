export const SITE_URL = "https://khanhthanhdev.github.io";

export const AUTHOR = {
  first: "Tran Khanh",
  last: "Thanh",
  name: "Tran Khanh Thanh",
  nativeName: "Trần Khánh Thành",
  image: `${SITE_URL}/assets/img/og-image.png`,
};

export const SOCIALS = {
  email: "thanhkt27507@gmail.com",
  github: "https://github.com/khanhthanhdev",
  scholar: "https://scholar.google.com/citations?user=n6rJ1zMAAAAJ",
  linkedin: "https://www.linkedin.com/in/khanhthanhdev",
  x: "https://twitter.com/khanhthanhdev",
};

/** Posts this prototype renders. `ALL_POSTS=1` renders every post, to time a build of the full blog. */
const MIGRATED_POSTS = ["2026-10-17-how-a-language-model-picks-the-next-word"];
export const isMigrated = (postId: string) => Boolean(process.env.ALL_POSTS) || MIGRATED_POSTS.includes(postId);

/** Pages the prototype does not have yet open on the live site. */
export const live = (path: string) => `${SITE_URL}${path}`;
