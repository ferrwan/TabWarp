// Map a keydown event to a switcher action, or null if it's ordinary typing.
// While an IME is composing (Vietnamese, Thai, CJK...), keys belong to the IME.
export function keyAction(e) {
  if (e.isComposing || e.keyCode === 229) return null;
  switch (e.key) {
    case "ArrowDown":
      return "next";
    case "ArrowUp":
      return "prev";
    case "Tab":
      return e.shiftKey ? "prev" : "next";
    case "Enter":
      return "commit";
    case "Escape":
      return "cancel";
    default:
      return null;
  }
}
