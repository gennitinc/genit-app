import { apiResponse } from "@/utils/apiResponse";

export interface InboxConversation {
  _id: string;
  organization: string;
  integration?: string;
  platform:
    | "instagram"
    | "facebook"
    | "x"
    | "twitter"
    | "linkedin"
    | "gmail"
    | "email"
    | "outlook"
    | "whatsapp"
    | "messenger"
    | "telegram"
    | "slack";
  platformConversationId: string;
  customerName: string;
  customerId?: string;
  customerAvatar?: string;
  customerHandle?: string;
  subject?: string;
  labels: string[];
  notes?: string;
  metadata?: Record<string, unknown>;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  status: "open" | "resolved" | "snoozed";
  isPinned: boolean;
  isMuted: boolean;
  isBlocked: boolean;
  clearedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InboxMessage {
  _id: string;
  conversationId: string;
  organization: string;
  platformMessageId?: string;
  senderType: "customer" | "agent" | "bot";
  content: string;
  attachments: InboxAttachment[];
  status: "queued" | "sending" | "sent" | "delivered" | "read" | "failed";
  error?: string;
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface InboxSyncResult {
  integrationId: string;
  accountName: string;
  platform: string;
  threadsProcessed: number;
  messagesImported: number;
  nextPageToken?: string;
  resultSizeEstimate?: number;
  liveOnly?: boolean;
  error?: string;
  /** Set by newer servers, whose error is already a plain sentence. */
  errorKind?: string;
  warning?: string;
}

export interface InboxAttachment {
  url: string;
  name: string;
  mimeType: string;
  size: number;
  kind: "image" | "video" | "audio" | "file";
  providerMessageId?: string;
  providerAttachmentId?: string;
  /** A post or reel someone shared: where it's from, its caption and the post's page. */
  share?: {
    platform: string;
    contentType: "reel" | "post" | "story" | "video";
    mediaId?: string;
    caption?: string;
    permalink?: string;
  };
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  status?: string;
  language?: string;
  category?: string;
  components?: Array<{ type?: string; text?: string }>;
}

export interface CallSession {
  _id: string;
  mode: "meeting_link" | "whatsapp_native";
  callType: "audio" | "video";
  direction: "inbound" | "outbound";
  status:
    | "permission_requested"
    | "invited"
    | "ringing"
    | "answered"
    | "declined"
    | "missed"
    | "ended"
    | "failed";
  joinUrl?: string;
  error?: string;
  metadata?: {
    meetingProvider?: "google_meet" | "microsoft_teams";
    transport?: "browser" | "gateway";
    offerSdp?: string;
    remoteAnswerSdp?: string;
    claimedBy?: string;
  } & Record<string, unknown>;
  conversation?:
    | string
    | {
        _id: string;
        customerName?: string;
        customerAvatar?: string;
        customerHandle?: string;
      };
  createdAt: string;
  answeredAt?: string;
  endedAt?: string;
}

export interface CallCapabilities {
  meetingLink: {
    available: boolean;
    provider?: "google_meet" | "microsoft_teams";
    providers?: Array<"google_meet" | "microsoft_teams">;
  };
  whatsappNative: {
    available: boolean;
    permissionGranted: boolean;
    gatewayConfigured: boolean;
    browserCalling?: boolean;
    reason?: string;
  };
}

export interface InboxFilters {
  platform?: string;
  integrationId?: string;
  status?: "all" | "open" | "resolved" | "snoozed";
  search?: string;
  sort?: "newest" | "oldest" | "unread";
  folder?: string;
  limit?: number;
  offset?: number;
}

export interface CreateConversationInput {
  integrationId: string;
  platform: InboxConversation["platform"];
  customerName: string;
  customerId?: string;
  customerHandle?: string;
  subject?: string;
}

export type UpdateConversationInput = Partial<
  Pick<
    InboxConversation,
    | "status"
    | "customerName"
    | "customerAvatar"
    | "subject"
    | "labels"
    | "notes"
    | "isPinned"
    | "isMuted"
    | "isBlocked"
  >
>;

export async function fetchConversations(
  filters: InboxFilters = {}
): Promise<InboxConversation[]> {
  const page = await fetchConversationPage(filters);
  return page.conversations;
}

export async function fetchConversationPage(
  filters: InboxFilters = {}
): Promise<{ conversations: InboxConversation[]; nextOffset: number | null; syncIssues?: {integrationId:string;message:string;kind:string}[] }> {
  const res = await apiResponse.get(`/inbox/conversations`, {
    params: filters,
  });
  return {
    conversations: res.data.conversations,
    nextOffset: res.data.nextOffset ?? null,
    syncIssues: res.data.syncIssues ?? [],
  };
}

export async function fetchMessages(
  conversationId: string
): Promise<InboxMessage[]> {
  const res = await apiResponse.get(
    `/inbox/conversations/${conversationId}/messages`
  );
  return res.data.messages;
}

export async function createConversation(
  input: CreateConversationInput
): Promise<InboxConversation> {
  const res = await apiResponse.post(`/inbox/conversations`, input);
  return res.data.conversation;
}

export async function syncInbox(
  input: {
    integrationId?: string;
    platform?: string;
    folder?: string;
    continueHistory?: boolean;
  } = {}
): Promise<InboxSyncResult[]> {
  const res = await apiResponse.post(`/inbox/sync`, input);
  return res.data.results;
}

export async function sendMessage(
  conversationId: string,
  content: string,
  attachments: InboxAttachment[] = []
): Promise<InboxMessage> {
  const res = await apiResponse.post(
    `/inbox/conversations/${conversationId}/messages`,
    { content, attachments }
  );
  return res.data.message;
}

export async function fetchConversationWhatsAppTemplates(
  conversationId: string
): Promise<WhatsAppTemplate[]> {
  const res = await apiResponse.get(
    `/inbox/conversations/${conversationId}/whatsapp-templates`
  );
  return res.data.templates;
}

export async function sendConversationWhatsAppTemplate(
  conversationId: string,
  input: { name: string; language: string; components?: unknown[] }
): Promise<InboxMessage> {
  const res = await apiResponse.post(
    `/inbox/conversations/${conversationId}/whatsapp-templates`,
    input
  );
  return res.data.message;
}

export async function fetchConversationCalls(conversationId: string): Promise<{
  capabilities: CallCapabilities;
  calls: CallSession[];
}> {
  const res = await apiResponse.get(
    `/inbox/conversations/${conversationId}/calls`
  );
  return { capabilities: res.data.capabilities, calls: res.data.calls };
}

export async function createConversationCall(
  conversationId: string,
  input: {
    mode: "meeting_link" | "whatsapp_native";
    callType: "audio" | "video";
    meetingProvider?: "google_meet" | "microsoft_teams";
    message?: string;
    sdp?: string;
  }
): Promise<CallSession> {
  const res = await apiResponse.post(
    `/inbox/conversations/${conversationId}/calls`,
    input
  );
  return res.data.call;
}

export async function requestConversationCallPermission(
  conversationId: string,
  input: {
    message?: string;
    template?: { name: string; language: string; components?: unknown[] };
  } = {}
): Promise<CallSession> {
  const res = await apiResponse.post(
    `/inbox/conversations/${conversationId}/call-permission`,
    input
  );
  return res.data.call;
}

export async function fetchLiveCalls(): Promise<CallSession[]> {
  const res = await apiResponse.get("/inbox/calls/live");
  return res.data.calls;
}

export async function acceptCall(
  callId: string,
  input: { stage: "pre_accept" | "accept"; sdp?: string }
): Promise<CallSession> {
  const res = await apiResponse.post(`/inbox/calls/${callId}/accept`, input);
  return res.data.call;
}

export async function rejectCall(callId: string): Promise<CallSession> {
  const res = await apiResponse.post(`/inbox/calls/${callId}/reject`);
  return res.data.call;
}

export async function endConversationCall(
  callId: string
): Promise<CallSession> {
  const res = await apiResponse.post(`/inbox/calls/${callId}/end`);
  return res.data.call;
}

export async function uploadInboxAttachment(
  file: File
): Promise<InboxAttachment> {
  const body = new FormData();
  body.append("file", file);
  const res = await apiResponse.post(`/inbox/attachments`, body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.attachment;
}

export async function downloadInboxAttachment(
  attachment: InboxAttachment
): Promise<void> {
  if (!attachment.providerMessageId || !attachment.providerAttachmentId) {
    window.open(attachment.url, "_blank", "noopener,noreferrer");
    return;
  }
  const response = await apiResponse.get(
    `/inbox/gmail-attachments/${encodeURIComponent(attachment.providerMessageId)}/${encodeURIComponent(attachment.providerAttachmentId)}`,
    { responseType: "blob" }
  );
  const objectUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = attachment.name;
  link.click();
  URL.revokeObjectURL(objectUrl);
}

export async function generateInboxDraft(
  conversationId: string,
  instruction?: string
): Promise<string> {
  const res = await apiResponse.post(
    `/inbox/conversations/${conversationId}/ai-draft`,
    { instruction }
  );
  return res.data.draft;
}

export async function retryInboxMessage(
  messageId: string
): Promise<InboxMessage> {
  const res = await apiResponse.post(`/inbox/messages/${messageId}/retry`);
  return res.data.message;
}

export async function markConversationAsRead(
  conversationId: string
): Promise<void> {
  await apiResponse.patch(`/inbox/conversations/${conversationId}/read`);
}

export async function markAllConversationsAsRead(): Promise<void> {
  await apiResponse.patch(`/inbox/conversations/read-all`);
}

export async function updateConversationStatus(
  conversationId: string,
  status: InboxConversation["status"]
): Promise<InboxConversation> {
  const res = await apiResponse.patch(
    `/inbox/conversations/${conversationId}`,
    { status }
  );
  return res.data.conversation;
}

export async function updateConversation(
  conversationId: string,
  input: UpdateConversationInput
): Promise<InboxConversation> {
  const res = await apiResponse.patch(
    `/inbox/conversations/${conversationId}`,
    input
  );
  return res.data.conversation;
}

export async function updateInboxMessage(
  messageId: string,
  content: string
): Promise<InboxMessage> {
  const res = await apiResponse.patch(`/inbox/messages/${messageId}`, {
    content,
  });
  return res.data.message;
}

export async function deleteInboxMessage(messageId: string): Promise<void> {
  await apiResponse.delete(`/inbox/messages/${messageId}`);
}

export async function deleteConversation(
  conversationId: string
): Promise<void> {
  await apiResponse.delete(`/inbox/conversations/${conversationId}`);
}

export async function clearConversation(conversationId: string): Promise<void> {
  await apiResponse.delete(`/inbox/conversations/${conversationId}/messages`);
}

export async function exportConversation(
  conversationId: string
): Promise<Blob> {
  const res = await apiResponse.get(
    `/inbox/conversations/${conversationId}/export`,
    { responseType: "blob" }
  );
  return res.data;
}

export interface LinkPreview {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
}

/** Title, image and site name for a link in a message, read by the server from the page. */
export async function fetchLinkPreview(url: string): Promise<LinkPreview | null> {
  const res = await apiResponse.get("/inbox/link-preview", { params: { url } });
  return res.data.preview ?? null;
}

/** The first web link in a message's text, without trailing punctuation. */
export function firstLink(text: string) {
  const match = /https?:\/\/[^\s<>"']+/i.exec(text);
  return match ? match[0].replace(/[),.!?;:'"\]]+$/, "") : "";
}

export function mailboxOptions(thread: InboxConversation) {
  if (!["gmail", "email", "outlook"].includes(thread.platform) || thread.platformConversationId.startsWith("draft:")) return [];
  const folder = thread.metadata?.folder;
  const flagged = thread.metadata?.flagged;
  return [
    ...(thread.unreadCount ? [] : [{value:"unread",label:"Mark as unread"}]),
    {value:flagged ? "unflag" : "flag",label:thread.platform==="outlook" ? (flagged ? "Remove flag" : "Flag") : (flagged ? "Remove star" : "Star")},
    ...(folder==="inbox" ? [{value:"archive",label:"Archive"}] : [{value:"inbox",label:"Move to inbox"}]),
    ...(folder==="spam" || folder==="trash" ? [] : [{value:"spam",label:"Move to spam"}]),
    ...(folder==="trash" ? [] : [{value:"trash",label:"Move to trash"}]),
  ];
}

export async function changeMailbox(id:string, action:string) {
  await apiResponse.patch(`/inbox/conversations/${id}/mailbox`, {action});
}
