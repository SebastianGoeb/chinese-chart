import { For } from "solid-js";
import {
  Revision,
  advancedLevel,
  levelName,
  revisionNames,
} from "../../services/hsk";

function Words() {
  return (
    <div class="min-h-screen">
      <h1 class="w-full py-6 text-center text-6xl font-light">
        {revisionNames[Revision.NEW]}
      </h1>
      <div class="grid grid-cols-2 gap-4 p-2 md:grid-cols-3">
        <For each={[1, 2, 3, 4, 5, 6, advancedLevel]}>
          {(level) => (
            <a
              class={[
                "flex h-48 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-500 bg-slate-200 text-[8rem] font-extrabold text-slate-700 hover:bg-slate-300",
                // The advanced band is one big list: give it a whole row.
                level === advancedLevel && "col-span-full",
              ]}
              href={`/chinese-chart/levels/${level}`}
            >
              {levelName(level)}
            </a>
          )}
        </For>
      </div>
    </div>
  );
}

export default Words;
