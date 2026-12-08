# Markdown Preview Smooth Scroll

A VS Code extension that makes the built-in Markdown preview and editor glide to follow each other instead of jumping. Scrolling in the preview yourself stops the preview's animation.

## Install

```sh
npm run package
code --install-extension markdown-preview-smooth-scroll-1.0.0.vsix
```

Then run **Developer: Reload Window**.

## Notes

- Change `TAU` in `media/smoothScroll.js` to adjust how tightly the preview follows. Lower is tighter.
- Editor smoothing comes from turning on `editor.smoothScrolling` for Markdown files. Set it to `false` under `[markdown]` in your settings to turn it off.
- Run tests with `npm test`.
