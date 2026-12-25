import { Revision, revisionNames } from "../../services/hsk";
import { revision, setRevision } from "../../state/config";
import Multibutton, { MultibuttonOption } from "../library/Multibutton";
import Zoomer from "./Zoomer";

const revisionOptions: MultibuttonOption<Revision>[] = [
  {
    displayName: revisionNames[Revision.OLD],
    value: Revision.OLD,
  },
  {
    displayName: revisionNames[Revision.NEW],
    value: Revision.NEW,
  },
];

/** Open it with `showModal()` on the dialog that `ref` hands out. */
function SettingsSidebar(props: { ref: (dialog: HTMLDialogElement) => void }) {
  let dialog!: HTMLDialogElement;

  return (
    <dialog
      ref={(element) => {
        dialog = element;
        props.ref(element);
      }}
      aria-labelledby="settings-title"
      // The content covers the whole dialog, so a click on the dialog itself
      // is one on the dimmed page next to it.
      onClick={(e) => e.target === dialog && dialog.close()}
      // The page is only dimmed a little: you watch it change as you choose.
      class="fixed inset-y-0 right-0 left-auto h-dvh max-h-none w-80 max-w-[85vw] border-l border-line-strong bg-surface text-ink transition-transform duration-200 backdrop:bg-ink/25 motion-safe:starting:open:translate-x-full"
    >
      <div class="flex h-full flex-col gap-6 overflow-y-auto overscroll-contain p-4 pb-8">
        <div class="flex items-center justify-between">
          <h2 id="settings-title" class="text-lg font-semibold">
            Settings
          </h2>
          <button
            class="-mr-2 p-2"
            aria-label="Close settings"
            onClick={() => dialog.close()}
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
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <a href="/known" class="underline" onClick={() => dialog.close()}>
          Known words: set my level, back up
        </a>

        {/* These two change nothing on the other tabs: say where to look. */}
        <h3 class="border-t border-line pt-6 font-semibold">Levels tab</h3>

        <div class="flex flex-col items-start gap-2">
          <h4>Zoom</h4>
          <Zoomer></Zoomer>
        </div>

        <div class="flex flex-col items-start gap-2">
          <h4>HSK</h4>
          <Multibutton
            options={revisionOptions}
            value={revision()}
            onChange={(value) => setRevision(value)}
          ></Multibutton>
        </div>
      </div>
    </dialog>
  );
}

export default SettingsSidebar;
