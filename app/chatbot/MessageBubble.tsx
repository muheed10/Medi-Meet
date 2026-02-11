"use client";

import { cn } from "@/lib/utils";
import { User, Bot } from "lucide-react";

interface MessageBubbleProps {
    role: "user" | "model";
    content: string;
}

export const MessageBubble = ({ role, content }: MessageBubbleProps) => {
    return (
        <div
            className={cn(
                "flex items-start gap-2.5 mb-4",
                role === "user" && "flex-row-reverse"
            )}
        >
            <div
                className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
                )}
            >
                {role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div
                className={cn(
                    "flex flex-col w-full max-w-[80%] leading-1.5 p-4 border-gray-200",
                    role === "user"
                        ? "bg-primary text-primary-foreground rounded-s-xl rounded-ee-xl"
                        : "bg-muted rounded-e-xl rounded-es-xl"
                )}
            >
                <div className="text-sm font-normal py-1 whitespace-pre-wrap">
                    {content.split(/(\[.*?\]\(.*?\))/g).map((part, i) => {
                        const match = part.match(/\[(.*?)\]\((.*?)\)/);
                        if (match) {
                            return (
                                <a
                                    key={i}
                                    href={match[2]}
                                    className="text-blue-600 dark:text-blue-400 hover:underline font-bold inline-flex items-center gap-1"
                                    target={match[2].startsWith("http") ? "_blank" : "_self"}
                                    rel={match[2].startsWith("http") ? "noopener noreferrer" : undefined}
                                >
                                    {match[1]}
                                </a>
                            );
                        }
                        return part;
                    })}
                </div>
            </div>
        </div>
    );
};
