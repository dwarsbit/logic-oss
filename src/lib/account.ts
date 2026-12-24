import { AccountServer, browserTransport } from "@scholarkit/editor/lib/account";

/** Only for who is signed in and what their plan has left: documents never go to the server. */
export const server = new AccountServer(browserTransport, "cursive");
