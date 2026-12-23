// Local fake AI provider for Phase 3 evaluation tests and --mock runs.
// It speaks the chat-completions request and response shape of the real
// providers. It makes no network call and no AI call.

export interface MockProviderOptions {
  bands?: {
    fluency?: number;
    vocabulary?: number;
    grammar?: number;
    pronunciation?: number;
  };
  /** Extra delay before the reply, to check latency records. */
  delayMs?: number;
}

interface PayloadAnswer {
  questionId?: string;
  spoken?: boolean;
}

function readPayload(init?: RequestInit): string {
  try {
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      messages?: { role?: string; content?: string }[];
    };
    const user = Array.isArray(body.messages)
      ? body.messages.find((message) => message.role === "user")
      : undefined;
    return typeof user?.content === "string" ? user.content : "";
  } catch {
    return "";
  }
}

function readAnswers(payload: string): PayloadAnswer[] {
  try {
    const parsed = JSON.parse(payload) as { answers?: PayloadAnswer[] };
    if (Array.isArray(parsed.answers) && parsed.answers.length > 0) {
      return parsed.answers;
    }
  } catch {
    // Fall through to one spoken answer.
  }
  return [{ questionId: "p1-relax", spoken: true }];
}

/** Builds a raw examiner reply that matches the scorer response schema. */
export function buildMockChatReply(
  payload: string,
  options: MockProviderOptions = {},
): unknown {
  const bands = {
    fluency: 6.5,
    vocabulary: 6,
    grammar: 5.5,
    pronunciation: 6,
    ...options.bands,
  };
  const answers = readAnswers(payload);
  return {
    criteria: [
      { key: "fluency", band: bands.fluency, summary: "Mock summary.", tip: "Mock tip." },
      { key: "vocabulary", band: bands.vocabulary, summary: "Mock summary.", tip: "Mock tip." },
      { key: "grammar", band: bands.grammar, summary: "Mock summary.", tip: "Mock tip." },
      { key: "pronunciation", band: bands.pronunciation, summary: "Mock summary.", tip: "Mock tip." },
    ],
    headline: "Mock headline.",
    summary: "Mock summary of the speaking test.",
    strengths: ["Mock strength one.", "Mock strength two."],
    tips: [
      { title: "Longer answers", detail: "Add one more detail.", drill: "Speak for 60 seconds." },
      { title: "Word choice", detail: "Use a clearer word.", drill: "Learn 5 new words." },
      { title: "Final sounds", detail: "Say the last sound.", drill: "Say three words." },
    ],
    answers: answers.map((answer) => ({
      questionId: answer.questionId ?? "p1-relax",
      band: 6,
      note: "Mock answer note.",
      upgrade: "Mock better phrase.",
      highlights: [],
      pronunciation: answer.spoken
        ? { word: "weekend", sound: "/d/", note: "Mock delivery note." }
        : null,
      drill: "Repeat the sentence.",
    })),
  };
}

/** Returns a fetch function that replies like a chat-completions provider. */
export function createMockChatFetch(
  options: MockProviderOptions = {},
): (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> {
  return async (_input, init) => {
    if (options.delayMs && options.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, options.delayMs));
    }
    const content = JSON.stringify(buildMockChatReply(readPayload(init), options));
    return new Response(
      JSON.stringify({ choices: [{ message: { content } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };
}
