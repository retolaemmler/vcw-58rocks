import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { createVoucherCheckout, isVoucherAccessKey, readVoucherForSession, safeOrigin, startRedemption } from "./gift-voucher.server";

// Remembers, in this browser only, the private keys of the vouchers it paid for.
const KEYS_COOKIE = "vcw_voucher_keys";
const browserKeys = () => (getCookie(KEYS_COOKIE) ?? "").split(".").filter(isVoucherAccessKey);

const lang = z.enum(["en", "de"]).catch("en");

export const buyGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    lang,
    recipient: z.string().max(60).default(""),
    sender: z.string().max(60).default(""),
    message: z.string().max(240).default(""),
  }).parse(input))
  .handler(async ({ data }) => {
    const { url, accessKey } = await createVoucherCheckout(safeOrigin(getRequestHeader("origin")), data.lang,
      { recipient: data.recipient, sender: data.sender, message: data.message });
    setCookie(KEYS_COOKIE, [accessKey, ...browserKeys()].slice(0, 5).join("."), {
      httpOnly: true, secure: true, sameSite: "none", partitioned: true, maxAge: 60 * 60 * 24 * 30, path: "/",
    });
    return { url };
  });

export const getGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({
    sessionId: z.string().max(255).regex(/^cs_[a-zA-Z0-9_]+$/),
    key: z.string().max(48).optional(),
  }).parse(input))
  .handler(async ({ data }) => readVoucherForSession(data.sessionId,
    [...(isVoucherAccessKey(data.key) ? [data.key] : []), ...browserKeys()]));

export const redeemGiftVoucher = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ lang, code: z.string().min(1).max(40) }).parse(input))
  .handler(async ({ data }) => startRedemption(safeOrigin(getRequestHeader("origin")), data.lang, data.code));
