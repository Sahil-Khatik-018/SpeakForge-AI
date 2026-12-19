import { useState } from "react";
import { Shuffle } from "lucide-react";
import Avatar from "./brand/Avatar";
import { Card } from "./app/ui";
import { btn } from "./app/styles";

const CHOICES = 8;

const randomSeed = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
const newChoices = () => Array.from({ length: CHOICES }, randomSeed);

/** The user's name and picture, and a tray of new characters to pick from. */
export default function AvatarPicker({ user, busy, onSave }) {
  const [choices, setChoices] = useState(null);

  const pick = async (seed) => {
    await onSave(seed);
    setChoices(null);
  };

  return (
    <Card className="p-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar user={user} size={76} />
        <div className="min-w-40 flex-1">
          <p className="font-serif text-[28px] leading-tight text-fg break-words">{user.name}</p>
          <p className="font-mono text-[13px] text-muted">@{user.username}</p>
        </div>
        <button type="button" aria-expanded={Boolean(choices)} onClick={() => setChoices(choices ? null : newChoices())} className={btn.ghost}>
          {choices ? "Keep this one" : "Change picture"}
        </button>
      </div>

      {choices && (
        <div className="border-t border-line pt-5 flex flex-col gap-4">
          <p className="font-body text-[14px] text-muted">
            Pick your character.{user.profilePicture && " It replaces your Google photo."}
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 justify-items-center">
            {choices.map((seed, i) => (
              <button
                key={seed}
                type="button"
                aria-label={`Character ${i + 1}`}
                disabled={busy}
                onClick={() => pick(seed)}
                className="rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <Avatar user={{ avatarSeed: seed }} size={64} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setChoices(newChoices())} className={`${btn.quiet} self-start -ml-3`}>
            <Shuffle size={15} /> Show others
          </button>
        </div>
      )}
    </Card>
  );
}
