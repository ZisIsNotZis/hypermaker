// A server-cut film: an audio link requests narration; a script and two or three pictures can
// also make a self-contained captioned film without a voice or a model.
export const method = {
  id: "firstcut",
  builtin: "firstcut",
  guide: [
    "For a captions-only film, link two or three pictures in act order and one plain text card with one nonblank line per picture. Leave audio unlinked. The server holds each picture long enough to read its line and burns the words into an MP4 with no audio stream.",
    "For a narrated film, link a finished audio card as the soundtrack. With several pictures, cuts follow the narration's measured phrase boundaries.",
    "Nothing is handed to a model for this method, and no agent runs."
  ].join("\n"),
  tools: ["Remotion 4", "@remotion/bundler", "@remotion/renderer", "Chromium"]
};
