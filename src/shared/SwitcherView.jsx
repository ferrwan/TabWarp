import { useEffect, useRef } from "react";

// Search box + result list. Styles live in ./tabs.css.
export default function SwitcherView({ switcher }) {
  const { visible, query, setQuery, selectedIndex, setSelectedIndex, commitAt, onKeyDown } =
    switcher;
  const selectedRef = useRef(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex, visible]);

  return (
    <div
      className="switcher"
      // Keep keyboard focus in the search box when clicking elsewhere in the panel
      onMouseDown={(e) => {
        if (e.target.tagName !== "INPUT") e.preventDefault();
      }}
    >
      <input
        className="search"
        type="text"
        placeholder="Search tabs…"
        autoFocus
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="list">
        {visible.map((t, i) => (
          <div
            key={t.id}
            ref={i === selectedIndex ? selectedRef : null}
            className={`row${i === selectedIndex ? " selected" : ""}`}
            // mousemove, not mouseenter: rows scrolling under a still cursor shouldn't steal the highlight
            onMouseMove={() => i !== selectedIndex && setSelectedIndex(i)}
            onClick={() => commitAt(i)}
          >
            {t.favIconUrl ? (
              <img src={t.favIconUrl} alt="" />
            ) : (
              <span className="icon-placeholder" />
            )}
            <span className="text">
              <span className="title">{t.title}</span>
              {t.displayUrl && (
                // Long URLs are cut off with an ellipsis; hover shows the full one
                <span className="url" title={t.url}>
                  {t.displayUrl}
                </span>
              )}
            </span>
            <span className="badge">{t.rank === 0 ? "Current" : t.rank}</span>
          </div>
        ))}
        {!visible.length && query.trim() && <div className="empty">No matching tabs</div>}
      </div>
    </div>
  );
}
