import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useChats, useMarkChatRead } from "../../../mock/hooks/useChats";
import {
  useChatMessages,
  useAppendChatMessage,
} from "../../../mock/hooks/useChatMessages";
import { ChatMessage } from "../../../mock/types/chat";
import { useRef } from "react";

export default function ChatThread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const threadId = id as string;
  const router = useRouter();
  const { data: threads = [] } = useChats();
  const markRead = useMarkChatRead();

  const thread = threads.find((t) => t.id === threadId);
  const { data: messages = [] } = useChatMessages(threadId);
  const appendMessage = useAppendChatMessage();

  const [input, setInput] = useState("");
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 10);
    }
  }, [messages]);

  useEffect(() => {
    // mark as read when opening
    if (thread) markRead(thread.id);
  }, [thread, markRead]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      threadId,
      sender: "user",
      text: input.trim(),
      timestamp: new Date().toISOString(),
    };
    appendMessage(threadId, newMessage);
    setInput("");
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isMe = item.sender === "user";
    return (
      <View
        className={`mb-2 flex-row ${isMe ? "justify-end" : "justify-start"}`}
      >
        <View
          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
            isMe ? "bg-primary" : "bg-gray-100"
          }`}
        >
          <Text className={`${isMe ? "text-white" : "text-primary"}`}>{item.text}</Text>
        </View>
        <Text className="text-[10px] text-gray-400 mt-1 self-end">
          {new Date(item.timestamp).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  };

  if (!thread) return null;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Header */}
      <View className="flex-row items-center px-5 py-4 border-b border-gray-100 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#7A8450" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-primary flex-1" numberOfLines={1}>
          {thread.sellerName}
        </Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={[...messages].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        className="flex-1 px-5 py-4"
      />

      {/* Input */}
      <View className="flex-row items-center p-3 border-t border-gray-100 bg-white">
        <TextInput
          className="flex-1 bg-gray-50 rounded-full px-4 py-3 mr-3"
          placeholder="Digite uma mensagem…"
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity
          onPress={handleSend}
          className={`p-3 rounded-full ${
            input.trim() ? "bg-primary" : "bg-gray-300"
          }`}
          disabled={!input.trim()}
        >
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
} 