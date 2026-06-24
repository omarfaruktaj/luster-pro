/**
 * AI chatbot service — wraps the `/api/chat` endpoint.
 */

import { apiPost } from "./api";
import type { ChatHistoryItem } from "@/lib/types";

export interface ChatRequest {
  message: string;
  history?: ChatHistoryItem[];
}

export interface ChatResponse {
  reply: string;
}

/** Send a message to the Lustre AI concierge and receive a reply. */
export function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  return apiPost<ChatResponse>("/api/chat", payload);
}
