export const BOUNDARY =
  "Pin Line stores short lines written by an admin and the days a member pins one of those lines. The lines are the admin's words, not a generated script. The app files a count of days and does not claim a mental-health result.";

export const HOUSE_LINES = [
  "The kettle clicked off before the street was loud.",
  "Leave the window latch where you found it.",
  "One coat on the hook is enough for the walk.",
  "Write the street name before you leave the building.",
  "The desk lamp stays on until the list is short.",
] as const;

export const FEATURES = [
  {
    title: "Lines the house wrote",
    body: "An admin types each sentence. Staff may add lines. The board never drafts a replacement paragraph for you.",
  },
  {
    title: "One pin each calendar day",
    body: "A member pins one line to a date. The database keeps a single row for that person and that day.",
  },
  {
    title: "A second pin replaces the first",
    body: "Pinning again on the same day swaps the sentence. The day still counts once when PIN_COUNT files the week.",
  },
  {
    title: "A filed count of days",
    body: "PIN_COUNT stores how many days this Monday-start week have a pin. Last week stays out of this file.",
  },
  {
    title: "The pinEnabled flag",
    body: "When pinEnabled is off, the job refuses to file a number. The pins remain. Nothing is invented in their place.",
  },
  {
    title: "A CSV of the board",
    body: "Download dates and lines, or the filed week counts. The file is a record, not a score.",
  },
] as const;

export const FAQ = [
  {
    q: "Who writes the lines?",
    a: "An admin writes them, and staff may add lines too. Pin Line stores the sentence that was typed. It does not generate a script.",
  },
  {
    q: "How many lines can I pin on one day?",
    a: "One. A second pin on the same calendar day replaces the first. The day still counts as one day in the week file.",
  },
  {
    q: "What does PIN_COUNT file?",
    a: "The number of days in the current Monday-start week that have a pin for that member. It does not score the sentences.",
  },
  {
    q: "What is pinEnabled?",
    a: "A setting. When it is true, PIN_COUNT may file the count. When it is false, the job stops and writes no number.",
  },
  {
    q: "Does this report a mental-health result?",
    a: "No. The app keeps lines and a count of days. It does not claim a change in mood, stress, or health.",
  },
  {
    q: "Can staff edit roles or delete users?",
    a: "No. Those server actions are refused for staff. Staff may add lines, pin for members, and run the job.",
  },
  {
    q: "Is there a payment step?",
    a: "No. Prices on the pricing page are listed so a studio can plan. This install does not take checkout.",
  },
  {
    q: "Are messages emailed?",
    a: "No. The contact form stores a row in SQLite. Someone reads it in the admin desk. No mail is sent.",
  },
] as const;

export const JOURNAL = [
  {
    slug: "one-sentence-on-the-card",
    title: "One sentence on the card",
    excerpt: "Pin Line stores a short line the house wrote. The card does not expand it into a script.",
    authorName: "Lila Chen",
    content: `A line on this board is one sentence. Lila writes it, or another admin does, and the desk stores the words exactly. Pin Line does not expand a sentence into a longer script, and it does not ask a model to invent the next line.

The shelf starts with five house lines. One of them is "The kettle clicked off before the street was loud." Another is "Leave the window latch where you found it." They are ordinary sentences from the Harbor Street studio, the kind of line you could copy onto a card. If the house wants a new sentence, staff or an admin types it. The new line joins the shelf only after that person saves it.

Members do not edit the sentence when they pin it. They choose a line and a calendar day. The pin is a record of that choice. A note under the pin can say where the card sat, such as the kitchen hook or the desk lamp, and that note is the member's own. It is not a rewrite of the line.

The public shelf shows published lines. An unpublished line stays off the member list until someone with the board marks it published. The text on the card is still the text that was typed. There is no second, generated version hiding behind it.

If you need a different sentence, ask the house to write one. The app will not produce it for you, and it will not tell you what the sentence means for your health.`,
  },
  {
    slug: "the-second-pin",
    title: "The second pin replaces the first",
    excerpt: "A member may pin one line per calendar day. Pinning again on that day swaps the sentence and leaves the day count at one.",
    authorName: "Lila Chen",
    content: `A member may pin one line per calendar day. The board keeps a single row for that person and that date. If you pin again on the same day, the second line replaces the first. The day does not become two days.

Nora's seed week shows the rule in the data. The first day of the week received one house line, then a second pin on that same day swapped in "The desk lamp stays on until the list is short." The row for that day is still one row. Two other days in the same week each have their own pin. The week file is 3, because three dates have a pin, not because three attempts were added together.

The replacement is immediate. The earlier sentence is no longer the pin for that day. It remains on the shelf, and you can pin it on a different day. The count job does not add a point for the sentence that was removed.

You can clear a day by removing the pin. That date then drops out of the next PIN_COUNT run. Leaving the pin in place and only changing the sentence keeps the date in the count.

The rule is a filing rule. It does not say that one sentence is better for you than another. It only says the week counts days, and a day holds one pin.`,
  },
  {
    slug: "how-the-week-is-filed",
    title: "How the week is filed",
    excerpt: "PIN_COUNT writes the number of days in the Monday week that already have a pin. It does not score the sentences.",
    authorName: "Lila Chen",
    content: `PIN_COUNT is a job on this install. It reads the pins for one member and one Monday-start week, counts the dates that have a pin, and files that whole number. A second pin on a date does not raise the number, because that date still has one pin.

The job runs when someone uses the admin button, or when you run npm run jobs on the server. Both paths use the same runner. Saving or replacing a pin queues the job for that member and that week. If a matching job is already waiting, the desk does not add a duplicate.

The flag pinEnabled has to be on. When it is off, the job stops and files nothing. The pins stay where they are. Turning the flag back on does not invent a count; someone still has to run the job.

The filed number is the number stored for that week. The live number is the count of pinned dates right now. They match after a successful job. A pin from last week stays on the board and stays out of this week's file.

The number is a count of days. It is not a score, a streak prize, or a claim about how anyone feels. Pin Line does not report a mental-health result.`,
  },
] as const;
