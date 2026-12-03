import TipTapLink from "@tiptap/extension-link";

export const Link = TipTapLink.extend({
  addKeyboardShortcuts() {
    return {
      "Mod-k": () => {
        this.editor.view.dom.dispatchEvent(new Event("edit-link"));
        return true;
      },
    };
  },
}).configure({ openOnClick: false });
