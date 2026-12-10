import {
  BaseInteraction,
  CommandInteraction,
  Message,
  MessageComponentInteraction,
  ModalSubmitInteraction
} from "discord.js";
import { CommandOption } from "./interfaces";

export type CommandOptions = CommandOption[] | [];

export type Categories =
  | "misc"
  | "admin"
  | "economy"
  | "fun"
  | "nsfw"
  | "owner"
  | "ticket"
  | "api"
  | "image";

export type Respondable =
  | CommandInteraction
  | MessageComponentInteraction
  | ModalSubmitInteraction
  | BaseInteraction
  | Message;
