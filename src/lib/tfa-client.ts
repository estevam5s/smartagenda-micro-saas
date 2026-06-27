"use client";
const GW = process.env.NEXT_PUBLIC_TFA_GATEWAY || "";
export const APP_LABEL = "SmartAgenda";
export const PROOF_KEY = "tfa_proof_smartagenda";
export async function requestOtp(email: string) {
  const res = await fetch(`${GW}/api/request-otp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ app: APP_LABEL, email }) });
  return res.json();
}
export async function verifyOtp(challenge: string, code: string) {
  const res = await fetch(`${GW}/api/verify-otp`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ challenge, code }) });
  return res.json();
}
export function saveProof(proof: string) { try { localStorage.setItem(PROOF_KEY, proof); } catch {} }
export function hasValidProof(): boolean {
  try { const t = localStorage.getItem(PROOF_KEY); if (!t) return false; const p = JSON.parse(atob(t.split(".")[0].replace(/-/g, "+").replace(/_/g, "/"))); return p.exp && Date.now() < p.exp; } catch { return false; }
}
export function gatewayConfigured() { return !!GW; }
