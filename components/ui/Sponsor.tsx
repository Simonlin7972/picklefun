"use client";

import { useEffect, useId, useState } from "react";
import { track } from "@/lib/analytics";
import { tr } from "@/lib/i18n";
import { currencyFor, jkopayFor, returnedCurrency, STRIPE_LINKS, useSponsor, type Currency } from "@/lib/sponsor";
import type { Bilingual } from "@/lib/zones";
import { useLang } from "../useLang";
import { Coffee, DownloadSimple } from "./icons";
import { DialogActions, DialogHeader, Modal, PRIMARY, SECONDARY, useLayout } from "./primitives";

const COPY = {
  title: { zh: "請匹克坊喝杯咖啡", en: "Buy PickleFun a coffee", ja: "PickleFunにコーヒーを1杯", vi: "Mời PickleFun một ly cà phê", es: "Invita a PickleFun a un café" },
  body: {
    zh: "匹克坊是一個人做的，3D 教學和計分板都免費。如果它幫上你，請我喝杯咖啡，讓我繼續做下去。",
    en: "PickleFun is made by one person, and the 3D lessons and the scoreboard are free. If it helped you, buy me a coffee to keep it going.",
    ja: "PickleFunは一人で作っていて、3Dレッスンもスコアボードも無料です。役に立ったら、コーヒーを1杯おごって応援してください。",
    vi: "PickleFun do một người làm, bài học 3D và bảng tính điểm đều miễn phí. Nếu nó giúp ích cho bạn, hãy mời mình một ly cà phê để mình làm tiếp nhé.",
    es: "PickleFun lo hace una sola persona, y las lecciones en 3D y el marcador son gratis. Si te ha servido, invítame a un café para seguir con él.",
  },
  pay: { zh: "請一杯咖啡", en: "Buy a coffee", ja: "コーヒーをおごる", vi: "Mời một ly cà phê", es: "Invitar a un café" },
  payNote: {
    zh: "付款由 Stripe 處理，可以用信用卡、Apple Pay 或 Google Pay。",
    en: "Payment goes through Stripe: card, Apple Pay or Google Pay.",
    ja: "お支払いはStripeで行います。カード、Apple Pay、Google Payが使えます。",
    vi: "Thanh toán qua Stripe: thẻ, Apple Pay hoặc Google Pay.",
    es: "El pago lo gestiona Stripe: tarjeta, Apple Pay o Google Pay.",
  },
  jkopay: { zh: "用街口", en: "JKoPay", ja: "JKoPay", vi: "JKoPay", es: "JKoPay" },
  jkoDesk: { zh: "打開街口 App，掃這個 QR code。", en: "Open JKoPay and scan this QR code.", ja: "JKoPayでこのQRコードを読み取ってください。", vi: "Mở JKoPay và quét mã QR này.", es: "Abre JKoPay y escanea este código QR." },
  jkoPhone: {
    zh: "存下這張圖，打開街口 App 的掃碼，選「相簿」再挑這張圖。",
    en: "Save the picture, then in JKoPay's scanner choose your photos and pick it.",
    ja: "画像を保存し、JKoPayの読み取り画面で写真から選んでください。",
    vi: "Lưu ảnh này, rồi trong máy quét của JKoPay chọn ảnh từ thư viện.",
    es: "Guarda la imagen y, en el escáner de JKoPay, elígela desde tus fotos.",
  },
  saveQr: { zh: "存下 QR 圖片", en: "Save the QR picture", ja: "QR画像を保存", vi: "Lưu ảnh QR", es: "Guardar la imagen QR" },
  jkoAlt: { zh: "匹克坊的街口收款碼", en: "PickleFun's JKoPay QR code", ja: "PickleFunのJKoPay QRコード", vi: "Mã QR JKoPay của PickleFun", es: "Código QR de JKoPay de PickleFun" },
  back: { zh: "返回", en: "Back", ja: "戻る", vi: "Quay lại", es: "Volver" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar" },
  thanksTitle: { zh: "謝謝你的咖啡！", en: "Thanks for the coffee!", ja: "コーヒーをありがとう！", vi: "Cảm ơn ly cà phê của bạn!", es: "¡Gracias por el café!" },
  thanksBody: {
    zh: "收到了。你的支持會變成更多教學和工具。",
    en: "It's arrived. Your support turns into more lessons and tools.",
    ja: "受け取りました。いただいた応援は、レッスンやツールづくりに使わせてもらいます。",
    vi: "Mình đã nhận được. Sự ủng hộ của bạn sẽ thành thêm bài học và công cụ mới.",
    es: "Recibido. Tu apoyo se convierte en más lecciones y herramientas.",
  },
  ok: { zh: "好", en: "OK", ja: "OK", vi: "OK", es: "Vale" },
} satisfies Record<string, Bilingual>;

/** Shown in development only, where a link may not be pasted in yet. */
const missingLink = (cur: Currency) => `lib/sponsor.ts 還沒填 STRIPE_LINKS.${cur}`;

/**
 * The coffee dialog: pay by card through Stripe, in the reader's currency, or on a Traditional
 * Chinese page by JKoPay's QR. Mount it once per page; the ways in open it through `useSponsor`.
 */
export function SponsorDialog() {
  const lang = useLang();
  const titleId = useId();
  const from = useSponsor((s) => s.from);
  const close = useSponsor((s) => s.close);
  const phone = useLayout() !== "desk";
  const [qr, setQr] = useState(false);
  const open = from !== null;
  const cur = currencyFor(lang);
  const link = STRIPE_LINKS[cur];
  const jkopay = jkopayFor(lang);

  // Each opening starts on the first view, not the QR left open last time.
  const [shown, setShown] = useState(open);
  if (open !== shown) {
    setShown(open);
    if (open) setQr(false);
  }

  useEffect(() => {
    if (from) track("sponsor_open", { from });
  }, [from]);

  return (
    <Modal open={open} onClose={close} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader id={titleId} title={tr(COPY.title, lang)} onClose={close} closeLabel={tr(COPY.close, lang)} />
        {qr && jkopay ? (
          <>
            <p className="text-sm leading-relaxed text-ink-body">{tr(phone ? COPY.jkoPhone : COPY.jkoDesk, lang)}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- a QR from public/, shown at its own size so it scans */}
            <img src={jkopay} alt={tr(COPY.jkoAlt, lang)} width={240} height={240} className="mx-auto aspect-square w-60 rounded-xl bg-white p-2 ring-1 ring-hairline" />
            <DialogActions>
              <button type="button" onClick={() => setQr(false)} className={`${SECONDARY} h-11 px-5 text-sm`}>
                {tr(COPY.back, lang)}
              </button>
              {phone && (
                <a
                  href={jkopay}
                  download="picklefun-jkopay.png"
                  onClick={() => track("sponsor_qr", { from: from ?? "menu" })}
                  className={`${PRIMARY} flex h-11 items-center justify-center gap-2 px-5 text-sm`}
                >
                  <DownloadSimple className="h-4 w-4" />
                  {tr(COPY.saveQr, lang)}
                </a>
              )}
            </DialogActions>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-ink-body">{tr(COPY.body, lang)}</p>
            <p className="text-xs leading-relaxed text-ink-caption">{link ? tr(COPY.payNote, lang) : missingLink(cur)}</p>
            <DialogActions>
              {jkopay && (
                <button
                  type="button"
                  onClick={() => {
                    track("outbound", { type: "sponsor", target: "jkopay", from: from ?? "menu" });
                    setQr(true);
                  }}
                  className={`${SECONDARY} h-11 px-5 text-sm`}
                >
                  {tr(COPY.jkopay, lang)}
                </button>
              )}
              {link ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener"
                  onClick={() => track("outbound", { type: "sponsor", target: "stripe", from: from ?? "menu" })}
                  className={`${PRIMARY} flex h-11 items-center justify-center gap-2 px-5 text-sm`}
                >
                  <Coffee className="h-4 w-4" />
                  {tr(COPY.pay, lang)}
                </a>
              ) : (
                <button type="button" disabled className={`${PRIMARY} flex h-11 items-center justify-center gap-2 px-5 text-sm`}>
                  <Coffee className="h-4 w-4" />
                  {tr(COPY.pay, lang)}
                </button>
              )}
            </DialogActions>
          </>
        )}
      </div>
    </Modal>
  );
}

/**
 * The thank-you after Stripe sends a visitor back (`?sponsor=thanks&cur=…`). It reports the
 * payment once, then takes the query off the address so a reload does not count it again.
 * Anyone can open that address, so `sponsor_paid` is a rough count; Stripe has the real one.
 */
export function SponsorThanks() {
  const lang = useLang();
  const titleId = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const cur = returnedCurrency(window.location.search);
    if (cur === undefined) return;
    track("sponsor_paid", { cur: cur ?? "unknown" });
    const url = new URL(window.location.href);
    url.searchParams.delete("sponsor");
    url.searchParams.delete("cur");
    window.history.replaceState(window.history.state, "", url);
    // Read from the address once the page is in the browser, which the server never sees.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(true);
  }, []);

  return (
    <Modal open={open} onClose={() => setOpen(false)} labelledBy={titleId}>
      <div className="flex flex-col gap-4 p-5">
        <DialogHeader id={titleId} title={tr(COPY.thanksTitle, lang)} />
        <p className="text-sm leading-relaxed text-ink-body">{tr(COPY.thanksBody, lang)}</p>
        <DialogActions>
          <button type="button" onClick={() => setOpen(false)} className={`${PRIMARY} h-11 px-5 text-sm`}>
            {tr(COPY.ok, lang)}
          </button>
        </DialogActions>
      </div>
    </Modal>
  );
}
