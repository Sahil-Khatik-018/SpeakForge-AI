import { useState } from "react";
import { Star } from "lucide-react";
import Avatar from "../brand/Avatar";
import { Card, Note } from "../app/ui";
import { btn, field } from "../app/styles";
import { deleteMyReview, getMyReview, submitMyReview } from "../../services/review.service";
import { readFormError } from "../../utils/formError";
import useLoad from "../../utils/useLoad";

const MIN_COMMENT = 10;
const MAX_COMMENT = 300;

function StarPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Stars" className="flex -ml-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={n === 1 ? "1 star" : `${n} stars`}
          onClick={() => onChange(n)}
          className="p-2 text-ember transition-transform hover:scale-110 rounded-full focus-visible:outline-2 focus-visible:outline-ember"
        >
          <Star size={26} fill={n <= value ? "currentColor" : "none"} strokeWidth={1.6} />
        </button>
      ))}
    </div>
  );
}

function ReviewForm({ review, author, onSaved, onCancel }) {
  const [rating, setRating] = useState(review?.rating || 0);
  const [comment, setComment] = useState(review?.comment || "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await submitMyReview({ rating, comment });
      await onSaved();
    } catch (err) {
      setError(readFormError(err).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <StarPicker value={rating} onChange={setRating} />
      {rating > 0 && (
        <>
          <label className="flex flex-col gap-2 font-label text-[13px] text-fg">
            <span className="flex justify-between">
              Your review
              <span className="font-mono text-[11.5px] text-muted tabular-nums">{comment.length} / {MAX_COMMENT}</span>
            </span>
            <textarea
              rows={4}
              maxLength={MAX_COMMENT}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What changed for you? What should we fix?"
              className={`${field} h-auto py-3 resize-y`}
            />
          </label>
          <div className="flex items-center gap-3 rounded-2xl bg-card-2/60 px-4 py-3">
            <Avatar user={{ avatarSeed: author.avatarSeed }} size={36} />
            <p className="font-body text-[13px] text-muted">
              We read it first. If it goes on our website, people see
              <span className="text-fg"> {author.name}, {author.role}</span> and this character.
            </p>
          </div>
          {error && <Note>{error}</Note>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy || comment.trim().length < MIN_COMMENT} className={btn.primary}>
              {busy ? "Sending…" : "Send review"}
            </button>
            {onCancel && <button type="button" onClick={onCancel} disabled={busy} className={`${btn.quiet} !h-11`}>Cancel</button>}
          </div>
        </>
      )}
    </form>
  );
}

/** Write, change or delete your own review. Hidden until the user has practiced enough to have an opinion. */
export default function ReviewCard() {
  const { data, reload } = useLoad(getMyReview);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  if (!data || (!data.eligible && !data.review)) return null;
  const { review, author } = data;

  const handleSaved = async () => {
    await reload();
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete your review?")) return;
    setError("");
    try {
      await deleteMyReview();
      await reload();
    } catch (err) {
      setError(readFormError(err).message);
    }
  };

  return (
    <Card as="section" className="p-5 sm:p-6 flex flex-col gap-4">
      <div>
        <h2 className="font-serif text-[24px] leading-none text-fg">{review ? "Your review" : "How is it going?"}</h2>
        <p className="mt-2 font-body text-[13.5px] text-muted">
          {!review && "Tell us honestly. Good or bad, it helps."}
          {review && (review.isApproved ? "It's on our website. Thank you!" : "Thank you! We'll read it before it goes on our website.")}
        </p>
      </div>

      {review && !editing ? (
        <>
          <div className="flex gap-0.5 text-ember" role="img" aria-label={`${review.rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} size={17} fill={n <= review.rating ? "currentColor" : "none"} strokeWidth={1.6} />
            ))}
          </div>
          <p className="font-body text-[14.5px] leading-relaxed text-fg break-words">{review.comment}</p>
          {error && <Note>{error}</Note>}
          <div className="flex gap-2">
            {data.eligible && <button type="button" onClick={() => setEditing(true)} className={btn.ghost}>Change</button>}
            <button type="button" onClick={handleDelete} className={`${btn.quiet} !h-10`}>Delete</button>
          </div>
        </>
      ) : (
        <ReviewForm review={review} author={author} onSaved={handleSaved} onCancel={review ? () => setEditing(false) : undefined} />
      )}
    </Card>
  );
}
