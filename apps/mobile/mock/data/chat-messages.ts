import { ChatMessage } from "../types/chat";

export const chatMessages: ChatMessage[] = [
  {
    id: "msg_001",
    threadId: "chat_001",
    sender: "seller",
    text: "Olá! Obrigado pela sua compra. Tudo certo com o tamanho?",
    timestamp: "2025-06-07T10:40:00Z",
  },
  {
    id: "msg_002",
    threadId: "chat_001",
    sender: "user",
    text: "Sim! Só queria confirmar o prazo de envio ☺️",
    timestamp: "2025-06-07T10:42:00Z",
  },
  {
    id: "msg_003",
    threadId: "chat_001",
    sender: "seller",
    text: "Seu pedido será enviado amanhã 😊",
    timestamp: "2025-06-07T10:45:00Z",
  },
  {
    id: "msg_004",
    threadId: "chat_002",
    sender: "seller",
    text: "Você poderia confirmar as medidas do busto, por favor?",
    timestamp: "2025-06-06T14:20:00Z",
  },
]; 