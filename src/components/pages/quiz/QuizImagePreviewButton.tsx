import { FaSearchPlus } from "react-icons/fa";

type QuizImagePreviewButtonProps = {
  src: string;
  onPreview: (url: string) => void;
  className?: string;
  imgClassName?: string;
};

/** Miniature cliquable (loupe) qui ouvre un aperçu sans déclencher le parent. */
const QuizImagePreviewButton = ({
  src,
  onPreview,
  className = "",
  imgClassName = "h-16 w-16 object-cover rounded shadow-sm",
}: QuizImagePreviewButtonProps) => {
  return (
    <button
      type="button"
      className={`relative shrink-0 rounded ${className}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onPreview(src);
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      aria-label="Aperçu de l'image"
    >
      <img src={src} alt="" className={imgClassName} draggable={false} />
      <span className="absolute bottom-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white pointer-events-none">
        <FaSearchPlus className="h-2.5 w-2.5" />
      </span>
    </button>
  );
};

export default QuizImagePreviewButton;
