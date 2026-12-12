"use client";

import { useEffect, useId, useState } from "react";
import { track } from "@/lib/analytics";
import { tr } from "@/lib/i18n";
import { currencyFor, returnedCurrency, STRIPE_LINKS, useSponsor, walletFor, type Currency, type WalletId } from "@/lib/sponsor";
import type { Bilingual } from "@/lib/zones";
import { useLang } from "../useLang";
import { Coffee, DownloadSimple } from "./icons";
import { DialogActions, DialogHeader, Modal, PRIMARY, SECONDARY, useLayout } from "./primitives";

const COPY = {
  title: { zh: "請作者喝杯咖啡吧！", en: "Buy the maker a coffee!", ja: "作者にコーヒーをおごろう！", vi: "Mời tác giả một ly cà phê nhé!", es: "¡Invita al autor a un café!", ko: "만든 사람에게 커피 한 잔 사 주세요!" },
  // Two paragraphs, split on the blank line.
  body: {
    zh: "PickleFun 目前是我獨立開發的，從 3D 教學、現場即時計分器到手指匹克練習小遊戲都免費。\n\n如果它能幫助你更認識匹克球，甚至開始了你的第一場匹克球，願意的話請我喝杯咖啡，我會把這個產品越做越好！",
    en: "I build PickleFun on my own, and everything is free: the 3D lessons, the live scoreboard and the Finger Pickle practice game.\n\nIf it helped you get to know pickleball, or even play your first game, buy me a coffee and I'll keep making it better!",
    ja: "PickleFunは個人で開発していて、3Dレッスン、試合中に使えるスコアボード、練習ミニゲーム「フィンガーピックル」まで全部無料です。\n\nピックルボールを知るきっかけや、初めての試合に役立ったなら、コーヒーを1杯おごってもらえるとうれしいです。もっと良くしていきます！",
    vi: "PickleFun do mình tự làm, và mọi thứ đều miễn phí: bài học 3D, bảng tính điểm trực tiếp và trò chơi luyện tập Finger Pickle.\n\nNếu nó giúp bạn hiểu pickleball hơn, hay thậm chí chơi trận đầu tiên, hãy mời mình một ly cà phê để mình làm nó ngày càng tốt hơn nhé!",
    es: "Hago PickleFun por mi cuenta, y todo es gratis: las lecciones en 3D, el marcador en directo y el juego de práctica Finger Pickle.\n\nSi te ha ayudado a conocer el pickleball, o incluso a jugar tu primer partido, invítame a un café y seguiré mejorándolo.",
    ko: "PickleFun은 혼자 개발하고 있고, 3D 레슨, 실시간 점수판, 연습 게임 핑거 피클까지 모두 무료예요.\n\n피클볼을 알게 되는 데, 혹은 첫 경기를 시작하는 데 도움이 됐다면 커피 한 잔으로 응원해 주세요. 더 좋게 만들어 갈게요!",
  },
  pay: { zh: "請一杯咖啡", en: "Buy a coffee", ja: "コーヒーをおごる", vi: "Mời một ly cà phê", es: "Invitar a un café", ko: "커피 한 잔 후원하기" },
  payNote: {
    zh: "付款由 Stripe 處理，可以用信用卡、Apple Pay 或 Google Pay。",
    en: "Payment goes through Stripe: card, Apple Pay or Google Pay.",
    ja: "お支払いはStripeで行います。カード、Apple Pay、Google Payが使えます。",
    vi: "Thanh toán qua Stripe: thẻ, Apple Pay hoặc Google Pay.",
    es: "El pago lo gestiona Stripe: tarjeta, Apple Pay o Google Pay.",
    ko: "결제는 Stripe로 처리돼요. 카드, Apple Pay, Google Pay를 쓸 수 있어요.",
  },
  saveQr: { zh: "存下 QR 圖片", en: "Save the QR picture", ja: "QR画像を保存", vi: "Lưu ảnh QR", es: "Guardar la imagen QR", ko: "QR 이미지 저장" },
  back: { zh: "返回", en: "Back", ja: "戻る", vi: "Quay lại", es: "Volver", ko: "뒤로" },
  close: { zh: "關閉", en: "Close", ja: "閉じる", vi: "Đóng", es: "Cerrar", ko: "닫기" },
  thanksTitle: { zh: "謝謝你的咖啡！", en: "Thanks for the coffee!", ja: "コーヒーをありがとう！", vi: "Cảm ơn ly cà phê của bạn!", es: "¡Gracias por el café!", ko: "커피 고마워요!" },
  thanksBody: {
    zh: "收到了。你的支持會變成更多教學和工具。",
    en: "It's arrived. Your support turns into more lessons and tools.",
    ja: "受け取りました。いただいた応援は、レッスンやツールづくりに使わせてもらいます。",
    vi: "Mình đã nhận được. Sự ủng hộ của bạn sẽ thành thêm bài học và công cụ mới.",
    es: "Recibido. Tu apoyo se convierte en más lecciones y herramientas.",
    ko: "잘 받았어요. 보내 주신 응원은 더 많은 레슨과 도구로 돌아갈 거예요.",
  },
  ok: { zh: "好", en: "OK", ja: "OK", vi: "OK", es: "Vale", ko: "확인" },
} satisfies Record<string, Bilingual>;

/** What each QR wallet's button and view say. Each is shown on one language's pages only (lib/sponsor.ts). */
const WALLET_COPY: Record<WalletId, Record<"button" | "desk" | "phone" | "alt", Bilingual>> = {
  jkopay: {
    button: { zh: "用街口贊助", en: "JKoPay", ja: "JKoPay", vi: "JKoPay", es: "JKoPay", ko: "JKoPay" },
    desk: { zh: "打開街口 App，掃這個 QR Code 就可以贊助囉！", en: "Open JKoPay and scan this QR code.", ja: "JKoPayでこのQRコードを読み取ってください。", vi: "Mở JKoPay và quét mã QR này.", es: "Abre JKoPay y escanea este código QR.", ko: "JKoPay 앱을 열고 이 QR 코드를 스캔하세요." },
    phone: {
      zh: "存下這張圖，打開街口 App 的掃碼，選「相簿」再挑這張圖。",
      en: "Save the picture, then in JKoPay's scanner choose your photos and pick it.",
      ja: "画像を保存し、JKoPayの読み取り画面で写真から選んでください。",
      vi: "Lưu ảnh này, rồi trong máy quét của JKoPay chọn ảnh từ thư viện.",
      es: "Guarda la imagen y, en el escáner de JKoPay, elígela desde tus fotos.",
      ko: "이미지를 저장한 뒤, JKoPay 스캔 화면에서 사진을 선택해 이 이미지를 고르세요.",
    },
    alt: { zh: "匹克坊的街口收款碼", en: "PickleFun's JKoPay QR code", ja: "PickleFunのJKoPay QRコード", vi: "Mã QR JKoPay của PickleFun", es: "Código QR de JKoPay de PickleFun", ko: "PickleFun의 JKoPay QR 코드" },
  },
  wechat: {
    button: { zh: "用微信贊助", en: "WeChat Pay", ja: "WeChat Pay", vi: "WeChat Pay", es: "WeChat Pay", ko: "WeChat Pay" },
    desk: { zh: "打開微信，掃這個 QR Code 就可以贊助囉！", en: "Open WeChat and scan this QR code.", ja: "WeChatでこのQRコードを読み取ってください。", vi: "Mở WeChat và quét mã QR này.", es: "Abre WeChat y escanea este código QR.", ko: "WeChat을 열고 이 QR 코드를 스캔하세요." },
    phone: {
      zh: "存下這張圖，打開微信的「掃一掃」，點右上角的相冊再挑這張圖。",
      en: "Save the picture, then in WeChat's Scan, open your album at the top right and pick it.",
      ja: "画像を保存し、WeChatの「スキャン」で右上のアルバムから選んでください。",
      vi: "Lưu ảnh này, rồi trong mục Quét của WeChat mở album ở góc trên bên phải và chọn ảnh.",
      es: "Guarda la imagen y, en Escanear de WeChat, abre el álbum arriba a la derecha y elígela.",
      ko: "이미지를 저장한 뒤, WeChat의 '스캔'에서 오른쪽 위 앨범을 열어 이 이미지를 고르세요.",
    },
    alt: { zh: "匹克坊的微信收款碼", en: "PickleFun's WeChat Pay QR code", ja: "PickleFunのWeChat Pay QRコード", vi: "Mã QR WeChat Pay của PickleFun", es: "Código QR de WeChat Pay de PickleFun", ko: "PickleFun의 WeChat Pay QR 코드" },
  },
};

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
  const wallet = walletFor(lang);
  const walletCopy = wallet && WALLET_COPY[wallet.id];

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
        {qr && wallet && walletCopy ? (
          <>
            <p className="text-sm leading-relaxed text-ink-body">{tr(phone ? walletCopy.phone : walletCopy.desk, lang)}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- a QR from public/, shown at its own size so it scans */}
            <img src={wallet.qr} alt={tr(walletCopy.alt, lang)} width={240} height={240} className="mx-auto aspect-square w-60 rounded-xl bg-white p-2 ring-1 ring-hairline" />
            <DialogActions>
              <button type="button" onClick={() => setQr(false)} className={`${SECONDARY} h-11 px-5 text-sm`}>
                {tr(COPY.back, lang)}
              </button>
              {phone && (
                <a
                  href={wallet.qr}
                  download={`picklefun-${wallet.id}${wallet.qr.slice(wallet.qr.lastIndexOf("."))}`}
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
            {tr(COPY.body, lang)
              .split("\n\n")
              .map((para) => (
                <p key={para} className="text-sm leading-relaxed text-ink-body">
                  {para}
                </p>
              ))}
            <p className="text-xs leading-relaxed text-ink-caption">{link ? tr(COPY.payNote, lang) : missingLink(cur)}</p>
            <DialogActions>
              {wallet && walletCopy && (
                <button
                  type="button"
                  onClick={() => {
                    track("outbound", { type: "sponsor", target: wallet.id, from: from ?? "menu" });
                    setQr(true);
                  }}
                  className={`${SECONDARY} flex h-11 items-center justify-center gap-2 px-5 text-sm`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- the wallet's own mark, from its site, at icon size */}
                  <img src={wallet.mark} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                  {tr(walletCopy.button, lang)}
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
