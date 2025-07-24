export interface ChatThread {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  lastMessage: string;
  updatedAt: string; // ISO date
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  sender: "user" | "seller";
  text: string;
  timestamp: string; // ISO
} 