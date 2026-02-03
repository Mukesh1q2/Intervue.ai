"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export function AISpark({
    className,
    delay = 0,
}: {
    className?: string
    delay?: number
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse",
                delay: delay,
                ease: "easeInOut",
            }}
            className={cn(
                "absolute w-1 h-1 rounded-full bg-primary blur-[1px]",
                className
            )}
        />
    )
}

export function AIGlow({
    className,
    children,
}: {
    className?: string
    children: React.ReactNode
}) {
    return (
        <div className={cn("relative group", className)}>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-purple-600/30 rounded-lg blur opacity-20 group-hover:opacity-60 transition duration-500" />
            {children}
        </div>
    )
}
