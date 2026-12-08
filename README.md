# Markdown Preview Smooth Scroll

Makes VS Code's built-in Markdown preview ease to follow the editor instead of jumping on every scroll sync.

- Scrolling, clicking or typing in the preview cancels the animation
- The preview's animation scroll events aren't echoed back to the editor
- Respects reduced motion
- Tune `TAU` in `media/smoothScroll.js` to follow the editor more tightly or more smoothly

This wraps the `window.scroll` call the built-in preview uses for scroll sync, so a future VS Code release that changes that falls back to the default jumping behavior.

## Development

```sh
npm test
npm run package
code --install-extension markdown-preview-smooth-scroll-0.1.0.vsix
```
