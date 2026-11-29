import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FaSearchPlus } from "react-icons/fa";
import type { QuizPublicQuestion } from "@/services/quiz";
import QuizQuestionBadges from "@/components/pages/quiz/QuizQuestionBadges";
import QuizQuestionHint from "@/components/pages/quiz/QuizQuestionHint";
import QuizExplanationBlock from "@/components/pages/quiz/QuizExplanationBlock";
import PopUp from "@/components/generic/PopUp";
import { shuffle } from "@/utils/shuffle";
import { renderInlineBold } from "@/utils/quiz/renderInlineBold";

export type OrderItem = {
  id: string;
  label: string;
  imageUrl?: string | null;
};

interface OrderQuestionProps {
  question: QuizPublicQuestion;
  disabled?: boolean;
  questionNumberLabel?: string | null;
  forfeitPointsOnHint?: boolean;
  onHintUsed?: () => void;
  onDraftChange?: (draft: { order: string[] } | null) => void;
};

interface SortableOrderItemProps {
  item: OrderItem;
  index: number;
  disabled: boolean;
  ringClass: string;
  onPreviewImage?: (imageUrl: string) => void;
}

const SortableOrderItem = ({
  item,
  index,
  disabled,
  ringClass,
  onPreviewImage,
}: SortableOrderItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    disabled,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    touchAction: disabled ? undefined : ("none" as const),
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.9 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg bg-white p-3 shadow-md select-none ${
        !disabled ? "cursor-grab active:cursor-grabbing" : ""
      } ${ringClass} ${isDragging ? "shadow-lg ring-2 ring-blue-300" : ""}`}
      {...attributes}
      {...listeners}
    >
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-gray-500 w-6 shrink-0">
          {index + 1}.
        </span>
        {item.imageUrl && (
          <button
            type="button"
            className="relative shrink-0 rounded"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPreviewImage?.(item.imageUrl!);
            }}
            aria-label="Aperçu de l'image"
          >
            <img
              src={item.imageUrl}
              alt=""
              className="h-16 w-16 object-contain rounded shadow-sm bg-white border border-gray-200"
              draggable={false}
            />
            <span className="absolute bottom-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white pointer-events-none">
              <FaSearchPlus className="h-2.5 w-2.5" />
            </span>
          </button>
        )}
        <span className="font-medium text-gray-900">{item.label}</span>
      </div>
    </div>
  );
};

const OrderQuestion = ({
  question,
  disabled,
  questionNumberLabel,
  forfeitPointsOnHint,
  onHintUsed,
  onDraftChange,
}: OrderQuestionProps) => {
  const { t } = useTranslation();

  const sourceItems = useMemo((): OrderItem[] => {
    const raw = question.payload.items ?? [];
    return raw.map((item, index) => ({
      id: String(item.id ?? index),
      label: item.label ?? "",
      imageUrl: item.imageUrl ?? null,
    }));
  }, [question.payload.items]);

  const hasAnswered = Boolean(question.userAnswer);
  const answeredOrder = Array.isArray(question.userAnswer?.order)
    ? (question.userAnswer?.order as string[])
    : null;
  const correctOrder = question.correctPayload?.correctOrder ?? null;
  const sortingDisabled = Boolean(disabled || hasAnswered);

  const [ordered, setOrdered] = useState<OrderItem[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Évite de bloquer le scroll mobile : drag après un petit mouvement
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    const map = new Map(sourceItems.map((item) => [item.id, item]));
    if (answeredOrder && answeredOrder.length > 0) {
      setOrdered(
        answeredOrder
          .map((id) => map.get(String(id)))
          .filter((item): item is OrderItem => Boolean(item))
      );
      onDraftChange?.(null);
      return;
    }
    if (hasAnswered && correctOrder && correctOrder.length > 0) {
      // Passé sans ordre : afficher l'ordre correct
      setOrdered(
        correctOrder
          .map((id) => map.get(String(id)))
          .filter((item): item is OrderItem => Boolean(item))
      );
      onDraftChange?.(null);
      return;
    }
    const shuffled = shuffle(sourceItems);
    setOrdered(shuffled);
    onDraftChange?.({ order: shuffled.map((item) => item.id) });
    // Shuffle once per question load (not on every items identity change)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, hasAnswered, answeredOrder?.join(","), correctOrder?.join(",")]);

  const handleDragEnd = (event: DragEndEvent) => {
    if (sortingDisabled) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setOrdered((prev) => {
      const oldIndex = prev.findIndex((item) => item.id === String(active.id));
      const newIndex = prev.findIndex((item) => item.id === String(over.id));
      if (oldIndex < 0 || newIndex < 0 || oldIndex === newIndex) return prev;
      const next = arrayMove(prev, oldIndex, newIndex);
      onDraftChange?.({ order: next.map((entry) => entry.id) });
      return next;
    });
  };

  const itemIds = useMemo(() => ordered.map((item) => item.id), [ordered]);

  return (
    <div className="space-y-3">
      {questionNumberLabel && (
        <p className="text-sm font-semibold text-gray-700">{questionNumberLabel}</p>
      )}
      <QuizQuestionBadges question={question} />
      <p className="text-md md:text-lg font-medium text-gray-900">
        {renderInlineBold(question.prompt)}
      </p>
      <p className="text-sm text-gray-600">{t("quiz.orderHint")}</p>

      {question.hint && !hasAnswered && (
        <QuizQuestionHint
          hint={question.hint}
          forfeitPointsOnHint={forfeitPointsOnHint}
          onHintUsed={onHintUsed}
        />
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={rectSortingStrategy}>
          <div className="grid gap-3 sm:grid-cols-2">
            {ordered.map((item, index) => {
              const ringClass =
                hasAnswered && correctOrder
                  ? correctOrder[index] === item.id
                    ? "ring-2 ring-green-400"
                    : "ring-2 ring-red-300"
                  : "";
              return (
                <SortableOrderItem
                  key={item.id}
                  item={item}
                  index={index}
                  disabled={sortingDisabled}
                  ringClass={ringClass}
                  onPreviewImage={setPreviewUrl}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      <PopUp
        isOpen={Boolean(previewUrl)}
        onClose={() => setPreviewUrl(null)}
        title="Aperçu"
        className="max-w-3xl"
      >
        {previewUrl && (
          <img
            src={previewUrl}
            alt=""
            className="max-h-[75vh] w-full object-contain bg-white rounded"
          />
        )}
      </PopUp>

      {hasAnswered && (
        <QuizExplanationBlock
          explanation={question.explanation}
          explanationImageUrl={question.explanationImageUrl}
        />
      )}
    </div>
  );
};

export default OrderQuestion;
