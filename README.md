# Markdown Preview Smooth Scroll

A VS Code extension that makes the built-in Markdown preview glide to follow the editor. By default the preview jumps to each new position as you scroll the editor.

Scrolling, clicking or pressing a key in the preview stops the animation and hands control back to you. When reduced motion is turned on in your system settings, the preview jumps as before.

## Getting started

Requires VS Code 1.75 or newer. There are no npm dependencies.

```sh
npm run package
code --install-extension markdown-preview-smooth-scroll-0.1.0.vsix
```

Run **Developer: Reload Window** in VS Code, then open any Markdown preview and scroll the editor.

## How it works

While the editor scrolls, VS Code's preview calls `window.scroll(x, y)` at most every 50 ms. `media/smoothScroll.js` is contributed through `markdown.previewScripts` and replaces `window.scroll` in the preview with an exponential ease toward the latest target, so each new call changes where the animation is heading.

The preview also reports its own scroll position back to the editor, ignoring only the 50 ms after a sync. An animation lasts longer than that, so the script swallows scroll events while it runs. Otherwise the editor and preview would push each other around.

Calls in the first 500 ms after the preview loads jump directly, so restoring the scroll position on open isn't animated.

## Tuning

`TAU` at the top of `media/smoothScroll.js` is the ease's time constant in milliseconds and defaults to 70. Lower values follow the editor more tightly. Higher values are smoother but trail further behind.

## Gotchas

This depends on internals of VS Code's built-in preview: that it scrolls with `window.scroll` and listens for scroll events on `window`. If a VS Code update changes either, the preview goes back to jumping and otherwise works normally.

## Development

```sh
npm test
```

`test/smoothScroll.test.js` runs the script against a fake `window` with controllable frames and time.
