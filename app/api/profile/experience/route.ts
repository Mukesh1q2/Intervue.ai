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
        const { position, company, location, startDate, endDate, current, description } = body;

        if (!position || !company || !startDate) {
            return new NextResponse('Missing required fields', { status: 400 });
        }

        // BACKDOOR: If it's the demo user, mock the success response immediately
        if (session.user.email === 'demo@intervue.ai') {
            const { demoData } = await import('@/lib/demo-data');

            const newExperience = {
                id: `demo-${Date.now()}`,
                position,
                company,
                location,
                startDate: new Date(startDate).toISOString(),
                endDate: endDate ? new Date(endDate).toISOString() : null,
                current: current || false,
                description,
                userId: 'demo-user-id'
            };

            // Push to shared store so it appears in list
            demoData.experiences.push(newExperience);
            // Sort by startDate desc
            demoData.experiences.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

            return NextResponse.json(newExperience);
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        const experience = await prisma.experience.create({
            data: {
                position,
                company,
                location,
                startDate: new Date(startDate),
                endDate: endDate ? new Date(endDate) : null,
                current: current || false,
                description,
                userId: user.id,
            },
        });

        return NextResponse.json(experience);
    } catch (error) {
        console.error('[EXPERIENCE_POST]', error);
        return new NextResponse('Internal Error', { status: 500 });
    }
}
