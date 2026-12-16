export function setupHelp() {
  const dialog = document.querySelector<HTMLDialogElement>(".help")!;
  const trigger = document.querySelector<HTMLButtonElement>(".help-open")!;
  trigger.onclick = () => dialog.showModal();
  dialog.querySelector("button")!.onclick = () => dialog.close();
  dialog.onclick = (event) => {
    if (event.target === dialog) dialog.close();
  };
  // Escape closes only the dialog, not the sheet behind it.
  dialog.onkeydown = (event) => {
    if (event.key === "Escape") event.stopPropagation();
  };
}
