import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        if (!params.id) {
            return new NextResponse('Missing ID', { status: 400 });
        }

        const skill = await prisma.skill.findUnique({
            where: { id: params.id },
            include: { user: true },
        });

        if (!skill) {
            return new NextResponse('Not found', { status: 404 });
        }

        if (skill.user.email !== session.user.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.skill.delete({
            where: { id: params.id },
        });

        return new NextResponse(null, { status: 200 });
    } catch (error) {
        console.error('[SKILLS_DELETE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
