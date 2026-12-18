const paths = {
  search: "M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  x: "M6 6l12 12M18 6 6 18",
  add: "M5 12h14M12 5v14",
  tick: "M4 12l5 5L20 6",
  next: "M9 5l7 7-7 7",
  prev: "M15 5l-7 7 7 7",
  arrow: "M3 12h18M14 5l7 7-7 7",
  trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
  pencil: "M4 15 16 3l5 5-12 12-6 1zM13 6l5 5",
  link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
  moon: "M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z",
  sun: "M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19",
  chef: "M5 14a5 5 0 0 1 2-10 6 6 0 0 1 10 0 5 5 0 0 1 2 10v7H5zM5 17h14M9 13v-2m6 2v-2",
};
export function Icon({
  name,
  size = 20,
  className,
}: {
  name: keyof typeof paths;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
