import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const body = await req.json();
        const { name, category, proficiency } = body;

        if (!name) {
            return new NextResponse('Missing required fields', { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        const skill = await prisma.skill.create({
            data: {
                name,
                category,
                proficiency,
                userId: user.id,
            },
        });

        return NextResponse.json(skill);
    } catch (error) {
        console.error('[SKILLS_POST]', error);
        // Handle unique constraint violation (P2002)
        if ((error as any).code === 'P2002') {
            return new NextResponse('Skill already exists', { status: 409 });
        }
        return new NextResponse('Internal Error', { status: 500 });
    }
}
