import { useCallback, useState } from "react";
import { ResultList, Tabs } from "../../components/admin/parts";
import { btn } from "../../components/app/styles";
import { Card, Item, Note, PageHead } from "../../components/app/ui";
import Avatar from "../../components/brand/Avatar";
import { listReviews, setReviewApproved } from "../../services/admin.service";
import { formatDate } from "../../utils/formatDate";
import { readFormError } from "../../utils/formError";
import useLoad from "../../utils/useLoad";

const VIEWS = [
  { value: false, label: "To check" },
  { value: true, label: "On the website" },
];

export default function Reviews() {
  const [view, setView] = useState({ approved: false, page: 1 });
  const [actionError, setActionError] = useState("");
  const { data, error, reload } = useLoad(useCallback(() => listReviews(view), [view]));

  const setApproved = async (review, isApproved) => {
    setActionError("");
    try {
      await setReviewApproved(review, isApproved);
      await reload();
    } catch (err) {
      setActionError(readFormError(err).message);
    }
  };

  return (
    <>
      <PageHead eyebrow="Reviews" title={<>What they <em className="text-ember">say.</em></>} sub="A review shows on the landing page only after you publish it." />
      <Item>
        <Tabs label="Reviews" options={VIEWS} value={view.approved} onChange={(approved) => setView({ approved, page: 1 })} />
      </Item>
      {actionError && <Note>{actionError}</Note>}

      <ResultList data={data} error={error} empty={view.approved ? "No review is on the website yet." : "No reviews waiting."} onPage={(page) => setView({ ...view, page })}>
        {(review) => (
          <Card as="article" key={review._id} className="p-5 sm:p-6 flex flex-wrap items-start gap-4">
            <Avatar user={review.userId} size={42} />
            <div className="flex-1 min-w-52">
              <p className="font-label text-[15px] font-medium text-fg">{review.userId?.name || "Deleted user"}</p>
              <p className="font-body text-[13px] text-muted">{review.rating} out of 5 · {formatDate(review.createdAt)}</p>
              <p className="mt-3 font-body text-[15px] leading-relaxed text-fg break-words">{review.comment}</p>
            </div>
            <button type="button" onClick={() => setApproved(review, !review.isApproved)} className={review.isApproved ? btn.ghost : btn.primary}>
              {review.isApproved ? "Hide" : "Publish"}
            </button>
          </Card>
        )}
      </ResultList>
    </>
  );
}
