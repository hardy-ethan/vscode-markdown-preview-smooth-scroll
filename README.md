# Markdown Preview Smooth Scroll

A VS Code extension that makes the built-in Markdown preview glide to follow the editor instead of jumping. Scrolling in the preview yourself stops the animation.

## Install

```sh
npm run package
code --install-extension markdown-preview-smooth-scroll-0.1.0.vsix
```

Then run **Developer: Reload Window**.

## Notes

- Change `TAU` in `media/smoothScroll.js` to adjust how tightly the preview follows. Lower is tighter.
- This relies on VS Code preview internals. If an update changes them, the preview just goes back to jumping.
- Run tests with `npm test`.
