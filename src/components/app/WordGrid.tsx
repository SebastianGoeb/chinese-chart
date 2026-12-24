import { For, createMemo } from "solid-js";
import { HskWord } from "../../services/hsk";
import { columns } from "../../state/config";
import { openWord } from "../../state/levels";
import VirtualRows from "../library/VirtualRows";
import Word from "./Word";

/** The words of a level as tiles, of which only those near the screen exist. */
function WordGrid(props: { words: HskWord[] }) {
  const rows = () => Math.ceil(props.words.length / columns());

  // The open word's panel is part of its tile, so the tile has to stay.
  const openRow = createMemo(() => {
    const open = openWord();
    const index = open
      ? props.words.findIndex((w) => w.level === open.level && w.no === open.no)
      : -1;
    return index === -1 ? undefined : Math.floor(index / columns());
  });

  return (
    <VirtualRows
      rows={rows()}
      itemsPerRow={columns()}
      keep={openRow()}
      placeholder={
        // Only the full rows, so there is no tile where there is no word.
        <div
          class="tile-placeholders absolute inset-x-0 top-0"
          style={{
            height: `calc(${Math.floor(props.words.length / columns())} * var(--row-height))`,
            "background-size": `${100 / columns()}% var(--row-height)`,
          }}
        ></div>
      }
    >
      {(row) => (
        // The background hides the empty tiles behind a pressed, smaller tile.
        <div
          class="grid h-full bg-paper"
          style={{
            "grid-template-columns": `repeat(${columns()}, minmax(0, 1fr))`,
          }}
        >
          <For
            each={props.words.slice(row() * columns(), (row() + 1) * columns())}
            keyed={false}
          >
            {(word) => <Word word={word()}></Word>}
          </For>
        </div>
      )}
    </VirtualRows>
  );
}

export default WordGrid;
