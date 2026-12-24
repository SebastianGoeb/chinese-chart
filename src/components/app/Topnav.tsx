import { useLocation } from "@solidjs/router";

const linkClass = (active: boolean) => [
  "p-3 hover:border-b-[7px] hover:border-b-line-strong md:px-8",
  {
    "border-b-accent border-b-[7px] hover:border-b-accent": active,
  },
];

function Topnav() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav class="fixed top-0 right-0 left-0 z-20 flex items-center justify-between border-b border-b-line-strong bg-bar px-4 text-xs md:px-16 md:text-base lg:px-32 xl:px-64 2xl:px-96">
      <h1 class="font-kaiti text-4xl font-semibold text-ink">中文</h1>
      <div class="flex gap-4">
        <a
          href="/words"
          class={linkClass(isActive("/words"))}
          style={{ "margin-bottom": "-4px" }}
        >
          HSK
        </a>
        <a
          href="/levels/1"
          class={linkClass(isActive("/levels"))}
          style={{ "margin-bottom": "-4px" }}
        >
          Levels
        </a>
        <a
          href="/compare"
          class={linkClass(isActive("/compare"))}
          style={{ "margin-bottom": "-4px" }}
        >
          Compare
        </a>
      </div>
    </nav>
  );
}

export default Topnav;
