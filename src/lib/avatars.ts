export const AVATARS = ["santa", "elf", "reindeer", "mrs-claus", "snowman", "parol", "gingerbread", "penguin", "goddess"] as const;

export type Avatar = (typeof AVATARS)[number];

export const AVATAR_NAMES: Record<Avatar, string> = {
  santa: "Santa",
  elf: "Elf",
  reindeer: "Reindeer",
  "mrs-claus": "Mrs. Claus",
  snowman: "Snowman",
  parol: "Parol",
  gingerbread: "Gingerbread",
  penguin: "Penguin",
  goddess: "Goddess",
};

export function toAvatar(value: string): Avatar {
  return AVATARS.find((avatar) => avatar === value) ?? "santa";
}
