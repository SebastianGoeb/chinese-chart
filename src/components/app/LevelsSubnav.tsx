import magnifyingGlass from "heroicons/24/outline/magnifying-glass.svg";
import { Show, createSignal } from "solid-js";
import { zoom } from "../../state/config";
import { marking, setMarking, setOpenWord } from "../../state/levels";
import { setQuery } from "../../state/search";

function LevelsSubnav() {
  const [filterOpen, setFilterOpen] = createSignal(false);

  function toggleMarking() {
    // An open word dims the page and would swallow the first tap.
    setOpenWord(undefined);
    setMarking(!marking());
  }

  return (
    <div class="fixed right-0 bottom-0 left-0 z-20">
      <Show when={filterOpen()}>
        <div class="border-t border-line-strong bg-surface">
          <div class="flex flex-col items-stretch gap-4 px-4 py-4 md:px-16 lg:px-32 xl:px-64 2xl:px-64">
            <h2 class="text-lg font-semibold">Filter</h2>
            <div class="relative grow">
              <div class="pointer-events-none absolute inset-y-0 left-0 ml-3 flex items-center">
                <img
                  src={magnifyingGlass}
                  alt="magnifying glass"
                  class="h-5 w-5"
                ></img>
              </div>
              <input
                class="block w-full pl-10"
                onInput={(e) => setQuery(e.target.value)}
              ></input>
            </div>
          </div>
        </div>
      </Show>

      <Show when={marking()}>
        <p class="border-t border-line-strong bg-accent px-4 py-2 text-center text-surface">
          Tap words to mark them known or unknown
        </p>
      </Show>

      <nav class="flex border-t border-line-strong bg-bar px-4 pb-8 md:px-16 lg:px-32 xl:px-64 2xl:px-64">
        {/* filter */}

        <div class="flex w-full items-center justify-around">
          <button
            class="px-8 py-2"
            aria-label="Filter"
            onClick={() => setFilterOpen(!filterOpen())}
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
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
          </button>

          <button
            class={[
              "px-8 py-2 disabled:opacity-30",
              marking() && "bg-accent text-surface",
            ]}
            disabled={zoom() === 5}
            aria-label="Mark words"
            aria-pressed={marking() ? "true" : "false"}
            onClick={toggleMarking}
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
                d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
              />
            </svg>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default LevelsSubnav;
