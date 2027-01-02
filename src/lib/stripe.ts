import "server-only";
import Stripe from "stripe";
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20", appInfo: { name: "SmartAgenda" } });
export const TRIAL_DAYS = 14;
export const REFUND_WINDOW_DAYS = 7;
