import { scheduler, type Command } from "./jobs";
const handle = scheduler((update) => self.postMessage(update));
self.onmessage = (event: MessageEvent<Command>) => {
  try {
    handle(event.data);
  } catch (error) {
    self.postMessage({ type: "error", message: String(error) });
  }
};
