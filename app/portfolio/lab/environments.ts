import { course } from "./course";
import { fold } from "./fold";
import { team } from "./team";
import { cart } from "./cart";
import { maze } from "./maze";
import type { Config, Environment } from "./protocol";
export function environment(c: Config): Environment {
  switch (c.chamber) {
    case 1:
    case 5:
      return maze(c);
    case 2:
      return cart(c);
    case 3:
      return course(c);
    case 4:
      return team(c);
    case 6:
      return fold(c);
  }
}
