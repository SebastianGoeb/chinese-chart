import { For } from "solid-js";

export interface MultibuttonOption<T> {
  displayName: string;
  value: T;
}

function Multibutton<T>(props: {
  options: MultibuttonOption<T>[];
  value: T;
  onChange: (t: T) => void;
}) {
  return (
    <div class="flex divide-x divide-line-strong border border-line-strong">
      <For each={props.options}>
        {(option) => (
          <button
            class={[
              "px-4 py-2",
              props.value == option.value
                ? "bg-accent text-surface" // on
                : "bg-surface text-ink", // off
            ]}
            onClick={() => props.onChange(option.value)}
          >
            {option.displayName}
          </button>
        )}
      </For>
    </div>
  );
}

export default Multibutton;
