CREATE TABLE profiles (
  student TEXT PRIMARY KEY NOT NULL,
  nickname TEXT NOT NULL,
  avatar INTEGER NOT NULL,
  color INTEGER NOT NULL,
  accessory INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE progress (
  student TEXT NOT NULL,
  item TEXT NOT NULL,
  correct INTEGER,
  saved INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (student,item)
);
--> statement-breakpoint
CREATE TABLE lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  fields TEXT NOT NULL,
  image TEXT,
  alt TEXT NOT NULL,
  updated INTEGER NOT NULL
);
