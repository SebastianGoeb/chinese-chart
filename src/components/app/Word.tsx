import { Show, createMemo } from "solid-js";
import { HskWord } from "../../services/hsk";
import { isWordKnown, setWordKnown } from "../../state/known";
import { isWordOpen, marking, setOpenWord } from "../../state/levels";

function Word(props: { word: HskWord }) {
  const chars = createMemo(() => props.word.chinese.length);
  const known = createMemo(() => isWordKnown(props.word.key));

  const isOpen = () => isWordOpen(props.word.level, props.word.no);

  function togglePopup() {
    if (isOpen()) {
      setOpenWord(undefined);
    } else {
      const { level, no } = props.word;
      setOpenWord({ level, no });
    }
  }

  function handleTap() {
    if (marking()) {
      setWordKnown(props.word.key, !known());
    } else {
      togglePopup();
    }
  }

  const fontSize = () => {
    if (chars() <= 2) {
      return "var(--tile-font-short)";
    }
    if (chars() <= 4) {
      return "var(--tile-font-medium)";
    }
    return "var(--tile-font-long)";
  };

  return (
    // container
    // The browser searches every positioned or clipped element on each tap. With
    // 11,000 tiles that is slow, so a tile is only either when it has to be:
    // positioned to hold its open panel, clipped when the word may not fit.
    <div class={["h-full w-full p-(--tile-gap)", isOpen() && "relative"]}>
      {/* pill */}
      <div
        style={{
          "font-size": fontSize(),
        }}
        class={[
          "flex h-(--tile-height) w-full shrink-0 cursor-pointer items-center justify-center rounded-sm border p-(--tile-padding) font-kaiti whitespace-nowrap",
          chars() >= 4 && "overflow-hidden",
          known()
            ? "border-known-line bg-(--tile-known)"
            : "border-line bg-surface",
          !isOpen() &&
            (known() ? "hover:bg-(--tile-known-hover)" : "hover:bg-bar"),
          isOpen() && "z-20",
        ]}
        data-tile
        onClick={handleTap}
      >
        {props.word.chinese}
      </div>

      {/* popup */}
      <Show when={isOpen()}>
        {/* z-30: on small screens the panel is a sheet above the bottom bar */}
        <div class="fixed right-0 bottom-0 left-0 z-30 mt-2 h-56 items-stretch border border-line-strong bg-surface shadow-lg shadow-ink/40 lg:absolute lg:inset-auto lg:top-full lg:left-(--panel-left) lg:z-20 lg:min-w-64">
          <svg
            viewBox="-40 0 40 10"
            xmlns="http://www.w3.org/2000/svg"
            class="absolute bottom-full left-0 hidden h-[10px] w-[90px] fill-surface stroke-line-strong lg:block"
          >
            <path d="M -40 10 C -10 10 -4 4 0 0 C 4 4 10 10 40 10" />
          </svg>

          <div class="w-full border-b border-line-strong p-2 font-semibold">
            {props.word.pinyin}
            <Show
              when={props.word.sense && props.word.sense !== props.word.pinyin}
            >
              <span class="font-normal text-ink-muted">
                {" "}
                · {props.word.sense}
              </span>
            </Show>
          </div>
          <div class="p-2">{props.word.english}</div>

          {/* The whole row is the tap target, so it is easy to hit on a phone. */}
          <label class="absolute right-0 bottom-0 left-0 flex cursor-pointer items-center gap-4 border-t border-line-strong p-4">
            <input
              type="checkbox"
              class="h-8 w-8 cursor-pointer rounded-sm text-known"
              checked={known()}
              onChange={(e) =>
                setWordKnown(props.word.key, e.currentTarget.checked)
              }
            />
            I know this word
          </label>
        </div>
      </Show>
    </div>
  );
}

export default Word;
