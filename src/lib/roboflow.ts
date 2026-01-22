import type { RoboflowResponse } from "@/types/roboflow";

export async function roboflowDetect(imageBytes: Uint8Array) {
  const apiKey = process.env.ROBOFLOW_API_KEY;
  const model = process.env.ROBOFLOW_MODEL;
  const version = process.env.ROBOFLOW_VERSION;

  if (!apiKey || !model || !version) {
    throw new Error("Missing ROBOFLOW env vars");
  }

  const url = `https://detect.roboflow.com/${model}/${version}?api_key=${apiKey}`;

  const form = new FormData();

  // ✅ Fix: copy so TS knows this isn't SharedArrayBuffer-backed
  const copy = new Uint8Array(imageBytes);
  form.append("file", new Blob([copy], { type: "image/jpeg" }), "frame.jpg");

  const res = await fetch(url, { method: "POST", body: form });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Roboflow error: ${res.status} ${text}`);
  }

  return (await res.json()) as RoboflowResponse;
}
