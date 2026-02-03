import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // BACKDOOR: Demo User
        if (session.user.email === 'demo@intervue.ai') {
            const { demoData } = await import('@/lib/demo-data');

            return NextResponse.json({
                name: 'Demo User',
                email: 'demo@intervue.ai',
                title: 'Senior Software Engineer',
                bio: 'Passionate developer preparing for FAANG interviews.',
                location: 'San Francisco, CA',
                phone: '+1 555-0123',
                linkedin: 'https://linkedin.com/in/demo',
                github: 'https://github.com/demo',
                experiences: demoData.experiences, // Use shared store
                education: demoData.education,     // Use shared store
                skills: demoData.skills,           // Use shared store
            });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                experiences: { orderBy: { startDate: 'desc' } },
                education: { orderBy: { startDate: 'desc' } },
                skills: true,
            },
        });

        return NextResponse.json(user);
    } catch (error) {
        console.error('[PROFILE_GET]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const body = await req.json();

        // BACKDOOR: Demo User
        if (session.user.email === 'demo@intervue.ai') {
            return NextResponse.json({
                ...body,
                id: 'demo-user-id',
                email: 'demo@intervue.ai'
            });
        }

        const { name, title, bio, location, website, github, linkedin, twitter } = body;

        const user = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                name,
                title,
                bio,
                location,
                github,
                linkedin,
            },
        });

        return NextResponse.json(user);
    } catch (error) {
        console.error('[PROFILE_PATCH]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
