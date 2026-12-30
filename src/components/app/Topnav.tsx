import { useLocation } from "@solidjs/router";
import SettingsSidebar from "./SettingsSidebar";

const linkClass = (active: boolean) => [
  "p-3 hover:border-b-[7px] hover:border-b-line-strong md:px-8",
  {
    "border-b-accent border-b-[7px] hover:border-b-accent": active,
  },
];

function Topnav() {
  const location = useLocation();
  let settings!: HTMLDialogElement;
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <>
      <nav class="fixed top-0 right-0 left-0 z-20 flex items-center justify-between border-b border-b-line-strong bg-bar px-4 text-xs md:px-16 md:text-base lg:px-32 xl:px-64 2xl:px-96">
        <h1 class="font-kaiti text-4xl font-semibold text-ink">中文</h1>
        <div class="flex items-center">
          <div class="flex md:gap-4">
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
          <button
            class="-mr-2 p-2 md:ml-4"
            aria-label="Settings"
            aria-haspopup="dialog"
            onClick={() => settings.showModal()}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              class="h-6 w-6"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.559.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.894.149c-.424.07-.764.383-.929.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.398.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
              />
            </svg>
          </button>
        </div>
      </nav>
      {/* outside the bar, whose text is smaller */}
      <SettingsSidebar ref={(dialog) => (settings = dialog)} />
    </>
  );
}

export default Topnav;
