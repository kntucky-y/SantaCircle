export function PeopleCount({ count }: { count: number }) {
  return (
    <div>
      <p className="text-4xl leading-tight font-semibold">{count}</p>
      <p className="text-sm text-muted">{count === 1 ? "person in" : "people in"}</p>
    </div>
  );
}
