import { useQuery } from "@tanstack/react-query";
import { ChatThread } from "../types/chat";
import { chatThreads } from "../data/chats";
import { useQueryClient } from "@tanstack/react-query";

export const useChats = () =>
  useQuery<ChatThread[]>({
    queryKey: ["chats"],
    queryFn: async () => chatThreads,
  });

export const useMarkChatRead = () => {
  const queryClient = useQueryClient();
  return (threadId: string) => {
    queryClient.setQueryData<any[]>(["chats"], (prev = []) =>
      prev.map((t: any) =>
        t.id === threadId ? { ...t, unreadCount: 0 } : t
      )
    );
  };
}; 