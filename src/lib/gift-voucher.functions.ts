import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { createVoucherCheckout, readVoucherForSession, safeOrigin, startRedemption } from "./gift-voucher.server";

const lang = z.enum(["en", "de"]).catch("en");

export const buyGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    lang,
    recipient: z.string().max(60).default(""),
    sender: z.string().max(60).default(""),
    message: z.string().max(240).default(""),
  }).parse(input))
  .handler(async ({ data }) => createVoucherCheckout(safeOrigin(getRequestHeader("origin")), data.lang,
    { recipient: data.recipient, sender: data.sender, message: data.message }));

export const getGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ sessionId: z.string().regex(/^cs_[a-zA-Z0-9_]+$/).max(255) }).parse(input))
  .handler(async ({ data }) => readVoucherForSession(data.sessionId));

export const redeemGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ lang, code: z.string().min(1).max(40) }).parse(input))
  .handler(async ({ data }) => startRedemption(safeOrigin(getRequestHeader("origin")), data.lang, data.code));
