"use client";

import { useState, useRef, useEffect } from "react";
import { Send, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageBubble } from "./MessageBubble";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner"; // Assuming sonner is installed as per package.json

interface ChatUIProps {
    isOpen: boolean;
    onClose: () => void;
}

interface Message {
    role: "user" | "model";
    content: string;
}

export const ChatUI = ({ isOpen, onClose }: ChatUIProps) => {
    const { user } = useUser();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new message
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim()) return;
        if (!user) {
            toast.error("Please login to use the chatbot");
            return;
        }

        const userMessage = input;
        setInput("");
        setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: userMessage }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Failed to get response");
            }

            const data = await response.json();
            // Handle markdown or structured text response
            const botReply = data.response;

            setMessages((prev) => [...prev, { role: "model", content: botReply }]);

        } catch (error) {
            console.error("Chat Error:", error);
            toast.error("Failed to send message. Please try again.");
            setMessages((prev) => [...prev, { role: "model", content: "Sorry, I encountered an error. Please try again later." }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Card className="fixed bottom-20 right-6 w-[350px] md:w-[400px] h-[500px] shadow-xl border-primary/20 z-50 flex flex-col animate-in slide-in-from-bottom-5 duration-300 bg-background">
            <CardHeader className="p-4 border-b flex flex-row items-center justify-between bg-primary text-primary-foreground rounded-t-lg">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <CardTitle className="text-lg">Health Assistant</CardTitle>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="text-primary-foreground hover:bg-primary/90 h-8 w-8">
                    <X className="h-5 w-5" />
                </Button>
            </CardHeader>

            <CardContent className="flex-1 p-0 overflow-hidden">
                <div className="h-full overflow-y-auto p-4 custom-scrollbar">
                    {messages.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                            <p className="text-sm">👋 Hi {user?.firstName || "there"}!</p>
                            <p className="text-xs mt-2">I can help detect symptoms, suggest doctors, or answer health questions.</p>
                        </div>
                    )}

                    {messages.map((msg, idx) => (
                        <MessageBubble key={idx} role={msg.role} content={msg.content} />
                    ))}

                    {isLoading && (
                        <div className="flex items-center gap-2 text-muted-foreground text-sm p-4">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            AI is thinking...
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>
            </CardContent>

            <CardFooter className="p-3 border-t bg-background">
                <form
                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                    className="flex w-full gap-2"
                >
                    <Input
                        placeholder="Type your symptoms..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isLoading}
                        className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
};
