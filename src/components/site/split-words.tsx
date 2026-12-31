import { Children, Fragment, cloneElement, isValidElement } from "react";

/**
 * Découpe un titre en mots (ou en lettres) masqués, qui montent un par un
 * quand le parent [data-reveal="words"] devient visible. Garde les <em>, <br>, etc.
 * Le texte reste lisible par les lecteurs d'écran (aria-label sur le parent conseillé).
 */
export function SplitWords({ children, by = "word" }: { children: React.ReactNode; by?: "word" | "char" }) {
  let i = 0;
  const walk = (node: React.ReactNode): React.ReactNode => {
    if (typeof node === "string" || typeof node === "number") {
      const parts = String(node).split(/(\s+)/);
      return parts.map((part, k) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) return " ";
        const pieces = by === "char" ? Array.from(part) : [part];
        return (
          <span key={k} className="sw-word">
            {pieces.map((p, c) => (
              <span key={c} className="sw">
                <span style={{ ["--i" as string]: i++ }}>{p}</span>
              </span>
            ))}
          </span>
        );
      });
    }
    if (Array.isArray(node)) return node.map((n, k) => <Fragment key={k}>{walk(n)}</Fragment>);
    if (isValidElement<{ children?: React.ReactNode }>(node) && node.props.children !== undefined) {
      return cloneElement(node, undefined, Children.map(node.props.children, walk));
    }
    return node;
  };
  return <>{walk(children)}</>;
}
