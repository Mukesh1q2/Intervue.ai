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

        // Verify ownership
        const experience = await prisma.experience.findUnique({
            where: { id: params.id },
            include: { user: true },
        });

        if (!experience) {
            return new NextResponse('Not found', { status: 404 });
        }

        if (experience.user.email !== session.user.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        await prisma.experience.delete({
            where: { id: params.id },
        });

        return new NextResponse(null, { status: 200 });
    } catch (error) {
        console.error('[EXPERIENCE_DELETE]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
