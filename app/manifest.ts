import type { MetadataRoute } from "next";
import { COLOR } from "@/lib/tokens";

/** Lets the site be added to a home screen and open full screen like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PickleFun | 匹克坊",
    short_name: "PickleFun",
    description: "3D 互動球場學匹克球入門：場地、發球、規則、計分、模擬比賽，讓你快速上手！",
    lang: "zh-Hant",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: COLOR.page,
    theme_color: COLOR.page,
    categories: ["education", "sports"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
