export const SECURITY_QUESTIONS_PATH = "/security-questions";
export const ANSWER_MAX_LENGTH = 100;

// Saved answers refer to these ids, so never rename or reuse one.
export const SECURITY_QUESTIONS = [
  { id: "favorite_video_game", text: "What is your favorite video game?" },
  { id: "first_console", text: "What was your first gaming console?" },
  { id: "favorite_color", text: "What is your favorite color?" },
  { id: "first_pet", text: "What was your first pet?" },
  {
    id: "maternal_grandma_last_name",
    text: "What is your maternal grandma's last name? (your mom's mother)",
  },
  {
    id: "paternal_grandma_last_name",
    text: "What is your paternal grandma's last name? (your dad's mother)",
  },
  {
    id: "least_favorite_artist",
    text: "Who is your least favorite music artist?",
  },
  {
    id: "favorite_movies",
    text: "What is your favorite movie series or genre?",
  },
  {
    id: "sibling_count",
    text: "How many siblings (not including you) do you have?",
  },
] as const;

export const isSecurityQuestion = (id: unknown): id is string =>
  SECURITY_QUESTIONS.some((question) => question.id === id);

// Capitalization and spacing should not matter. Hashes depend on this, so
// changing it would invalidate every saved answer.
export const normalizeAnswer = (answer: string) =>
  answer.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
