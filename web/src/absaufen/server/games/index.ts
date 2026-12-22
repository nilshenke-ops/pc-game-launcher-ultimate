import type { GameId } from "../../shared/balance";
import type { GameModule } from "./types";
import { boiler } from "./boiler";
import { cannon } from "./cannon";
import { slots } from "./slots";
import { crabs } from "./crabs";
import { dice } from "./dice";
import { blackjack } from "./blackjack";
import { chests } from "./chests";
import { allin } from "./allin";

export const MODULES: Record<GameId, GameModule> = { boiler, cannon, slots, crabs, dice, blackjack, chests, allin };
