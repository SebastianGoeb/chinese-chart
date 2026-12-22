import { useLocation, useNavigate } from "@solidjs/router";
import { ParentComponent, Show } from "solid-js";
import { knownWords } from "../../state/known";
import Topnav from "./Topnav";

export const knownWordsPath = "/chinese-chart/known";

function RedirectToSetup() {
  useNavigate()(knownWordsPath, { replace: true });
  return null;
}

const App: ParentComponent = (props) => {
  const location = useLocation();
  // The first visit starts by asking what the user already knows.
  const needsSetup = () =>
    knownWords() === undefined && location.pathname !== knownWordsPath;

  return (
    <div class="pt-10">
      <Topnav></Topnav>
      <Show when={!needsSetup()} fallback={<RedirectToSetup />}>
        {props.children}
      </Show>
    </div>
  );
};

export default App;
