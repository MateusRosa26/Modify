import { ChatThread } from "../types/chat";

export const chatThreads: ChatThread[] = [
  {
    id: "chat_001",
    sellerId: "seller_001",
    sellerName: "Designs by Maria",
    sellerAvatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=64&q=60",
    lastMessage: "Seu pedido será enviado amanhã 😊",
    updatedAt: "2025-06-07T10:45:00Z",
    unreadCount: 2,
  },
  {
    id: "chat_002",
    sellerId: "seller_002",
    sellerName: "Ateliê Fashion",
    sellerAvatar:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=64&q=60",
    lastMessage: "Você poderia confirmar as medidas?",
    updatedAt: "2025-06-06T14:20:00Z",
    unreadCount: 0,
  },
]; 