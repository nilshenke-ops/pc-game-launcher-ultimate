// Kahoot bots: public entry of the bot modules. Join a live game with several players at once: the browser reserves
// one session per bot through our worker (it cannot read Kahoot's session header cross-origin), opens the WebSocket
// directly at kahoot.it, solves the challenge Kahoot sends for the connection key and then speaks the CometD/Bayeux
// handshake over that socket.
// In the game the bots answer quiz and true/false questions (colored buttons), single-choice polls, multiple select,
// sliders, puzzles, open text, scales and pin questions: automatically, or with a color the user picks for the
// colored buttons. Once the quiz of the running game is loaded, the bots use its solutions where one exists and only
// guess otherwise.
export * from "./kahoot-names";
export * from "./kahoot-question";
export * from "./kahoot-quiz";
export * from "./kahoot-challenge";
export * from "./kahoot-session";
export * from "./kahoot-bot";
