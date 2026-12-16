import { CharacterFace } from "@/components/art/characters";

export default function Loading() {
  return (
    <div role="status" className="grid justify-items-center gap-4 py-24 text-muted">
      <span className="bob">
        <CharacterFace avatar="reindeer" className="w-24" />
      </span>
      <p>On its way</p>
    </div>
  );
}
