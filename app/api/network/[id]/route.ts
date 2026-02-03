import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, role, company, status, notes, lastContacted } = body;

        // Verify ownership
        const existingContact = await prisma.contact.findUnique({
            where: { id: params.id },
            include: { user: true }
        });

        if (!existingContact || existingContact.user.email !== session.user.email) {
            return NextResponse.json({ error: 'Contact not found or unauthorized' }, { status: 404 });
        }

        const updatedContact = await prisma.contact.update({
            where: { id: params.id },
            data: {
                ...(name && { name }),
                ...(role !== undefined && { role }),
                ...(company !== undefined && { company }),
                ...(status && { status }),
                ...(notes !== undefined && { notes }),
                ...(lastContacted !== undefined && { lastContacted: lastContacted ? new Date(lastContacted) : null }),
            },
        });

        return NextResponse.json(updatedContact);
    } catch (error) {
        console.error('Error updating contact:', error);
        return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Verify ownership
        const existingContact = await prisma.contact.findUnique({
            where: { id: params.id },
            include: { user: true }
        });

        if (!existingContact || existingContact.user.email !== session.user.email) {
            return NextResponse.json({ error: 'Contact not found or unauthorized' }, { status: 404 });
        }

        await prisma.contact.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting contact:', error);
        return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 });
    }
}
