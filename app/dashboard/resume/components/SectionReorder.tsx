'use client';

import { useState } from 'react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, ChevronDown, ChevronUp, EyeOff, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export type SectionId = 'summary' | 'experience' | 'skills' | 'projects' | 'education' | 'certificates';

interface Section {
    id: SectionId;
    label: string;
    visible: boolean;
}

const DEFAULT_SECTIONS: Section[] = [
    { id: 'summary', label: 'Professional Summary', visible: true },
    { id: 'experience', label: 'Work Experience', visible: true },
    { id: 'skills', label: 'Skills', visible: true },
    { id: 'projects', label: 'Projects', visible: true },
    { id: 'education', label: 'Education', visible: true },
    { id: 'certificates', label: 'Certificates', visible: true },
];

interface SortableSectionProps {
    section: Section;
    onToggleVisibility: (id: SectionId) => void;
}

function SortableSection({ section, onToggleVisibility }: SortableSectionProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: section.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={cn(
                "flex items-center gap-3 p-3 bg-glass-heavy rounded-lg transition-all",
                isDragging && "opacity-50 shadow-lg z-50",
                !section.visible && "opacity-50"
            )}
        >
            {/* Drag Handle */}
            <button
                {...attributes}
                {...listeners}
                className="p-1 cursor-grab active:cursor-grabbing hover:bg-glass-light rounded text-gray-500 hover:text-gray-300 transition-colors"
            >
                <GripVertical className="w-4 h-4" />
            </button>

            {/* Section Name */}
            <span className={cn(
                "flex-1 text-sm font-medium",
                section.visible ? "text-gray-200" : "text-gray-500"
            )}>
                {section.label}
            </span>

            {/* Visibility Toggle */}
            <button
                onClick={() => onToggleVisibility(section.id)}
                className={cn(
                    "p-1.5 rounded transition-colors",
                    section.visible
                        ? "text-green-400 hover:bg-green-500/10"
                        : "text-gray-500 hover:bg-glass-light"
                )}
                title={section.visible ? 'Hide section' : 'Show section'}
            >
                {section.visible ? (
                    <Eye className="w-4 h-4" />
                ) : (
                    <EyeOff className="w-4 h-4" />
                )}
            </button>
        </div>
    );
}

interface SectionReorderProps {
    onOrderChange?: (sections: Section[]) => void;
}

export default function SectionReorder({ onOrderChange }: SectionReorderProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [sections, setSections] = useState<Section[]>(DEFAULT_SECTIONS);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 5 },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setSections((items) => {
                const oldIndex = items.findIndex(i => i.id === active.id);
                const newIndex = items.findIndex(i => i.id === over.id);
                const newOrder = arrayMove(items, oldIndex, newIndex);
                onOrderChange?.(newOrder);
                return newOrder;
            });
        }
    };

    const toggleVisibility = (id: SectionId) => {
        setSections((items) => {
            const newItems = items.map(item =>
                item.id === id ? { ...item, visible: !item.visible } : item
            );
            onOrderChange?.(newItems);
            return newItems;
        });
    };

    const visibleCount = sections.filter(s => s.visible).length;

    return (
        <div className="glass-card overflow-hidden">
            {/* Header */}
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full p-4 flex items-center justify-between hover:bg-glass-light transition-colors"
            >
                <div className="flex items-center gap-2">
                    <GripVertical className="w-5 h-5 text-orange-400" />
                    <span className="font-semibold text-gray-200">Section Order</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">
                        {visibleCount}/{sections.length} visible
                    </span>
                    {isExpanded ?
                        <ChevronUp className="w-4 h-4 text-gray-500" /> :
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                    }
                </div>
            </button>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-glass-border"
                    >
                        <div className="p-4">
                            <p className="text-xs text-gray-500 mb-3">
                                Drag to reorder sections. Click eye to show/hide.
                            </p>

                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <SortableContext
                                    items={sections.map(s => s.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    <div className="space-y-2">
                                        {sections.map((section) => (
                                            <SortableSection
                                                key={section.id}
                                                section={section}
                                                onToggleVisibility={toggleVisibility}
                                            />
                                        ))}
                                    </div>
                                </SortableContext>
                            </DndContext>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Export section utilities
export { DEFAULT_SECTIONS };
export type { Section };
