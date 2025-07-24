import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChatMessage } from "../types/chat";
import { chatMessages } from "../data/chat-messages";

export const useChatMessages = (threadId: string) =>
  useQuery<ChatMessage[]>({
    queryKey: ["chat", threadId],
    queryFn: async () => chatMessages.filter((m) => m.threadId === threadId),
    enabled: !!threadId,
  });

export const useAppendChatMessage = () => {
  const queryClient = useQueryClient();
  return (threadId: string, message: ChatMessage) => {
    queryClient.setQueryData<ChatMessage[]>(["chat", threadId], (prev = []) => [
      ...prev,
      message,
    ]);
  };
}; 