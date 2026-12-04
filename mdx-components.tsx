import type { MDXComponents } from "mdx/types";
import { Terminal } from "@/components/Terminal";
import { Snippet } from "@/components/Snippet";
import { Automaton } from "@/components/Automaton";
import { TextFigure } from "@/components/TextFigure";

// Project write-ups render inside the man page's DESCRIPTION block (and <slug>.examples.mdx inside
// EXAMPLES); styling lives in globals.css (.man-body).
// ## in MDX sits inside a section (an h2), so it renders one level down.
// Components usable in the MDX: <Terminal cmd exit out />, <Snippet tabs | lines />, <TextFigure />,
// and <Automaton /> (kleene-star's live DFA).
const components: MDXComponents = {
  h2: (props) => <h3 {...props} />,
  Terminal,
  Snippet,
  Automaton,
  TextFigure,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
