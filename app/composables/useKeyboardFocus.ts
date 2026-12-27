// Options for `focus()` called from a script. Safari outlines every element focused this way,
// so a menu opened with a finger looked like it had a selected item. The outline is for
// keyboard users only.
export function useKeyboardFocus() {
  let usesKeyboard = false;
  const onPointer = () => { usesKeyboard = false; };
  const onKey = () => { usesKeyboard = true; };

  // The capture phase comes before the handlers that move the focus.
  onMounted(() => {
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("keydown", onKey, true);
  });
  onBeforeUnmount(() => {
    window.removeEventListener("pointerdown", onPointer, true);
    window.removeEventListener("keydown", onKey, true);
  });

  return (): FocusOptions => ({ focusVisible: usesKeyboard });
}
