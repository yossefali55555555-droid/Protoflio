import { useState } from "react";
import { profile } from "../data/content";
export default function ProfilePhoto() {
  const [failed, setFailed] = useState(false);
  const initials = profile.name.split(" ").map((s) => s[0]).join("");
  return (
    <div className="photo" data-hot>
      {failed ? <span className="mono" aria-label={`${profile.name} monogram`}>{initials}</span>
        : <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={320} height={320} loading="lazy" onError={() => setFailed(true)} />}
    </div>
  );
}
