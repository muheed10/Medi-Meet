"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatUI } from "./ChatUI";

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Context/Provider wrapper could go here if needed */}
            <ChatUI isOpen={isOpen} onClose={() => setIsOpen(false)} />

            {!isOpen && (
                <Button
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-6 right-6 h-14 rounded-full shadow-lg z-50 transition-all duration-300 hover:scale-105 flex items-center gap-2 px-4"
                    variant="default"
                >
                    <span className="hidden md:inline font-semibold">Talk with AI</span>
                    <MessageCircle className="h-8 w-8" />
                </Button>
            )}
        </>
    );
}
