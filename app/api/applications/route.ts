
import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const applications = await prisma.application.findMany({
            where: { userId: user.id },
            include: {
                job: true
            },
            orderBy: { updatedAt: 'desc' }
        });

        return NextResponse.json({ success: true, data: applications });
    } catch (error) {
        console.error("Failed to fetch applications:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const json = await req.json();
        const { jobId, status } = json;

        if (!jobId) {
            return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Upsert application
        const application = await prisma.application.upsert({
            where: {
                userId_jobId: {
                    userId: user.id,
                    jobId: jobId
                }
            },
            update: {
                status: status || 'SAVED',
                updatedAt: new Date()
            },
            create: {
                userId: user.id,
                jobId: jobId,
                status: status || 'SAVED'
            }
        });

        return NextResponse.json({ success: true, data: application });

    } catch (error) {
        console.error("Failed to create application:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
