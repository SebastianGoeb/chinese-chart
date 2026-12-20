import { useLocation } from "@solidjs/router";

const linkClass = (active: boolean) => [
  "p-3 hover:border-b-[7px] hover:border-b-rose-200 md:px-8",
  {
    "border-b-rose-500 border-b-[7px] hover:border-b-rose-500": active,
  },
];

function Topnav() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav class="fixed left-0 right-0 top-0 z-20 flex items-center justify-between border-b border-b-stone-500 bg-lime-50 px-4 text-xs md:px-16 md:text-base lg:px-32 xl:px-64 2xl:px-96">
      <h1 class="font-kaiti text-4xl font-semibold text-stone-700">中文</h1>
      <div class="flex gap-4">
        <a
          href="/chinese-chart/words"
          class={linkClass(isActive("/chinese-chart/words"))}
          style={{ "margin-bottom": "-4px" }}
        >
          HSK
        </a>
        <a
          href="/chinese-chart/levels/1"
          class={linkClass(isActive("/chinese-chart/levels"))}
          style={{ "margin-bottom": "-4px" }}
        >
          Levels
        </a>
        <a
          href="/chinese-chart/compare"
          class={linkClass(isActive("/chinese-chart/compare"))}
          style={{ "margin-bottom": "-4px" }}
        >
          Compare
        </a>
      </div>
    </nav>
  );
}

export default Topnav;
