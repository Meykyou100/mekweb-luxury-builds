/** Notifications on this phone or computer. The messages themselves are sent by server/push.ts. */
import type { Store } from "./store";

export type PushState = "unsupported" | "install" | "blocked" | "off" | "on";

const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const installed = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

const worker = () => navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" });
const bytes = (key: string) => Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const same = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

async function subscribe(store: Store) {
  const res = await fetch("/api/push");
  if (!res.ok) throw new Error(`push ${res.status}`);
  const key = bytes(((await res.json()) as { key: string }).key);
  await worker();
  const { pushManager } = await navigator.serviceWorker.ready;
  let sub = await pushManager.getSubscription();
  if (sub && !same(sub.options.applicationServerKey, key)) {
    await store.removeDevice(sub.endpoint).catch(() => {});
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await store.addDevice({ endpoint: sub.endpoint, keys: sub.toJSON().keys ?? {} });
}

export async function pushState(): Promise<PushState> {
  // Apple allows notifications only once the admin is on the Home Screen
  if (isApple && !installed()) return "install";
  if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration("/admin");
  return Notification.permission === "granted" && (await reg?.pushManager.getSubscription()) ? "on" : "off";
}

/** Must be called from a click: browsers refuse to ask otherwise. */
export async function turnOn(store: Store): Promise<PushState> {
  if ((await Notification.requestPermission()) !== "granted") return Notification.permission === "denied" ? "blocked" : "off";
  await subscribe(store);
  return "on";
}
export async function turnOff(store: Store): Promise<PushState> {
  const sub = await (await navigator.serviceWorker?.getRegistration("/admin"))?.pushManager?.getSubscription();
  if (sub) {
    await store.removeDevice(sub.endpoint);
    await sub.unsubscribe();
  }
  return "off";
}
/** On opening: the browser may have changed its address, or the server its key. */
export async function keepOn(store: Store) {
  if (!store.demo && (await pushState()) === "on") await subscribe(store);
}
