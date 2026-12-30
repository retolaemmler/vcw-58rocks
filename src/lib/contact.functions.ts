import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact";
import { defaultContactDeps, submitContactMessage } from "./contact.server";

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => contactSchema.parse(input))
  .handler(async ({ data }) => submitContactMessage(data, await defaultContactDeps()));
