"use client"

import * as React from "react"
import {
    Calculator,
    Calendar,
    CreditCard,
    Settings,
    Smile,
    User,
    LayoutDashboard,
    Briefcase,
    FileText,
    Video,
    LogOut,
    Code2
} from "lucide-react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"

import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command"

export function CommandMenu() {
    const [open, setOpen] = React.useState(false)
    const router = useRouter()

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener("keydown", down)
        return () => document.removeEventListener("keydown", down)
    }, [])

    const runCommand = React.useCallback((command: () => unknown) => {
        setOpen(false)
        command()
    }, [])

    return (
        <>
            <CommandDialog open={open} onOpenChange={setOpen}>
                <CommandInput placeholder="Type a command or search..." />
                <CommandList>
                    <CommandEmpty>No results found.</CommandEmpty>
                    <CommandGroup heading="Navigation">
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard'))}
                        >
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            <span>Dashboard</span>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/jobs'))}
                        >
                            <Briefcase className="mr-2 h-4 w-4" />
                            <span>Job Discovery</span>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/resume'))}
                        >
                            <FileText className="mr-2 h-4 w-4" />
                            <span>Resume Studio</span>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/interview'))}
                        >
                            <Video className="mr-2 h-4 w-4" />
                            <span>Mock Interview</span>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/practice/leetcode'))}
                        >
                            <Code2 className="mr-2 h-4 w-4" />
                            <span>LeetCode Practice</span>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Settings">
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/profile'))}
                        >
                            <User className="mr-2 h-4 w-4" />
                            <span>Profile</span>
                            <CommandShortcut>⌘P</CommandShortcut>
                        </CommandItem>
                        <CommandItem
                            onSelect={() => runCommand(() => router.push('/dashboard/settings'))}
                        >
                            <Settings className="mr-2 h-4 w-4" />
                            <span>Settings</span>
                            <CommandShortcut>⌘S</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup heading="Actions">
                        <CommandItem
                            onSelect={() => runCommand(() => signOut())}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Log out</span>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </CommandDialog>
        </>
    )
}
