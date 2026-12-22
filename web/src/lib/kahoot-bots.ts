// Kahoot bots: public entry of the bot modules. Join a live game with several players at once: the browser reserves
// one session per bot through our worker (it cannot read Kahoot's session header cross-origin), opens the WebSocket
// directly at kahoot.it, solves the challenge Kahoot sends for the connection key and then speaks the CometD/Bayeux
// handshake over that socket.
// In the game the bots answer single-choice quiz questions (the colored buttons, including true/false): automatically
// with a random color, or with a color the user picks on the page.
export * from "./kahoot-names";
export * from "./kahoot-question";
export * from "./kahoot-challenge";
export * from "./kahoot-session";
export * from "./kahoot-bot";
